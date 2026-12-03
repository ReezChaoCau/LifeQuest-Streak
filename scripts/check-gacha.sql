-- Run with psql -v ON_ERROR_STOP=1 against a migrated local Supabase database.
begin;
set local plpgsql.check_asserts = on;
select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
insert into auth.users(id) values (auth.uid());
insert into public.players(id,display_name,gold,lifetime_gold_earned) values (auth.uid(),'Forge test',50,123);
insert into public.equipment(player_id) values (auth.uid());
insert into public.characters(player_id,name,level,experience,unspent_stat_points,strength,vitality,intelligence,agility,wisdom)
  values (auth.uid(),'Forge test',1,0,0,5,5,5,5,5);
insert into public.inventory_entries(player_id,item_id,quantity,rolled_rarity,bonus_stat,bonus_percent)
  select auth.uid(), item, 1, rarity, stat, power from (values
    ('worn-blade','common','coinBoost',2), ('worn-blade','common','luckyRoll',1),
    ('travel-cloak','legendary','coinBoost',10), ('swift-band','legendary','luckyRoll',15),
    ('oak-staff','epic','doubleStreak',12), ('oak-staff','common','coinBoost',1)
  ) fixture(item,rarity,stat,power);
insert into public.quests(player_id,title,description,category,difficulty,status,experience_reward,gold_reward,
  quest_type,recurrence,source) values (auth.uid(),'Quest','','home','normal','active',60,25,'side','none','custom');

set local role authenticated;
do $$
declare
  request uuid := gen_random_uuid();
  target uuid;
  material uuid;
  receipt jsonb;
  saved jsonb;
  quest_id uuid;
  timestamp_before timestamptz;
  progress jsonb := '{"level":1,"experience":60,"unspentStatPoints":0,"unspentSkillPoints":0}';
  completion jsonb;
  seed double precision;
  original_player uuid := auth.uid();
  prior_balance integer;
  unlocks jsonb;
  shop_id text;
  shop_price integer;
begin
  assert public.gacha_rarity(44.999,0) = 'common' and public.gacha_rarity(45,0) = 'uncommon';
  assert public.gacha_rarity(78,0) = 'rare' and public.gacha_rarity(93,0) = 'epic' and public.gacha_rarity(99,0) = 'legendary';
  assert public.gacha_rarity(34.999,15) = 'common' and public.gacha_rarity(35,15) = 'uncommon';
  assert public.gacha_rarity(63,15) = 'rare' and public.gacha_rarity(85,15) = 'epic' and public.gacha_rarity(96,15) = 'legendary';
  perform public.set_equipment_slot('weapon',(select id from public.inventory_entries where item_id='worn-blade' and bonus_stat='coinBoost'));
  perform public.set_equipment_slot('armor',(select id from public.inventory_entries where item_id='travel-cloak'));
  perform public.set_equipment_slot('accessory',(select id from public.inventory_entries where item_id='swift-band'));
  assert public.equipped_bonus('coinBoost') = 10 and public.equipped_bonus('luckyRoll') = 15;

  receipt := public.play_gacha(request,'roll');
  assert receipt->>'outcome' = 'rolled';
  assert public.play_gacha(request,'roll') = receipt;
  assert (select count(*) from public.inventory_entries) = 7;
  assert (select gold=0 and lifetime_gold_earned=123 from public.players);
  begin
    perform public.play_gacha(gen_random_uuid(),'roll');
    raise exception 'accepted insufficient funds';
  exception when raise_exception then assert sqlerrm = 'gold_short'; end;

  select id into quest_id from public.quests;
  select date_trunc('milliseconds',updated_at) into timestamp_before from public.characters;
  completion := jsonb_build_object('id',gen_random_uuid(),'questId',quest_id,'completedAt',now(),
    'experienceAwarded',60,'baseExperience',60,'bonusExperience',0,'bonusLines','[]'::jsonb);
  saved := public.commit_quest_reward(completion,progress,timestamp_before);
  assert (saved->>'goldAwarded')::int = 27;
  assert (select gold=27 and lifetime_gold_earned=150 from public.players);
  assert (select gold_awarded=27 from public.quest_completions);
  begin
    perform public.commit_quest_reward(completion,progress,timestamp_before);
    raise exception 'paid twice';
  exception when raise_exception then assert sqlerrm = 'already_complete'; end;

  -- Ignore the random draw when selecting fixture copies.
  select id into target from public.inventory_entries where item_id='worn-blade' and bonus_stat='coinBoost' and id<>(receipt->>'entryId')::uuid;
  select id into material from public.inventory_entries where item_id='worn-blade' and bonus_stat='luckyRoll' and id<>(receipt->>'entryId')::uuid;
  begin
    perform public.play_gacha(gen_random_uuid(),'upgrade',target,material,'common');
    raise exception 'consumed equipped copy';
  exception when raise_exception then assert sqlerrm = 'upgrade_equipped'; end;
  perform public.set_equipment_slot('weapon',material);
  assert public.equipped_bonus('coinBoost')=10 and public.equipped_bonus('luckyRoll')=15;
  perform public.set_equipment_slot('weapon',null);
  begin
    perform public.play_gacha(gen_random_uuid(),'upgrade',target,target,'common');
    raise exception 'accepted same copy twice';
  exception when raise_exception then assert sqlerrm = 'invalid_material'; end;

  -- Choose reproducible success and failure draws without relying on a PostgreSQL version's PRNG sequence.
  seed := 0;
  loop
    perform setseed(seed);
    exit when random() < 0.8;
    seed := seed + 0.001;
  end loop;
  perform setseed(seed);
  request := gen_random_uuid();
  saved := public.play_gacha(request,'upgrade',target,material,'common');
  assert saved->>'outcome'='upgraded' and saved->>'rarity'='uncommon' and (saved->>'percent')::int=4;
  assert public.play_gacha(request,'upgrade',target,material,'common')=saved;
  assert not exists(select 1 from public.inventory_entries where id=material);

  select id into target from public.inventory_entries where item_id='oak-staff' and rolled_rarity='epic' and id<>(receipt->>'entryId')::uuid;
  select id into material from public.inventory_entries where item_id='oak-staff' and rolled_rarity='common' and id<>(receipt->>'entryId')::uuid;
  seed := 0;
  loop
    perform setseed(seed);
    exit when random() >= 0.2;
    seed := seed + 0.001;
  end loop;
  perform setseed(seed);
  saved := public.play_gacha(gen_random_uuid(),'upgrade',target,material,'epic');
  assert saved->>'outcome'='destroyed';
  assert not exists(select 1 from public.inventory_entries where id in (target,material));
  assert exists(select 1 from public.inventory_entries where id=(receipt->>'entryId')::uuid);
  -- Shop/achievement grants and recurring quest rewards share the draw wallet.
  select c.id, c.gold_value into strict shop_id, shop_price from public.items c
    where c.gold_value > 0 and not exists(select 1 from public.inventory_entries i where i.item_id=c.id)
    order by c.gold_value, c.id limit 1;
  perform public.change_gold(250,250);
  perform public.buy_shop_item(shop_id);
  select gold into prior_balance from public.players;
  assert prior_balance = 277 - shop_price;
  begin
    perform public.buy_shop_item(shop_id);
    raise exception 'charged duplicate shop purchase';
  exception when raise_exception then assert sqlerrm='already_owned'; end;
  assert (select gold from public.players)=prior_balance;

  select date_trunc('milliseconds',updated_at) into timestamp_before from public.characters;
  unlocks := jsonb_build_array(jsonb_build_object('achievementId','test','milestoneId','forge-1',
    'unlockedAt',now(),'goldAwarded',10,'experienceAwarded',10));
  perform public.claim_milestones(unlocks,progress || jsonb_build_object('experience',70,'updatedAt',now()),timestamp_before);
  begin
    perform public.claim_milestones(unlocks,progress,timestamp_before);
    raise exception 'granted duplicate milestone';
  exception when unique_violation then null; end;
  assert (select gold from public.players)=prior_balance+10;

  insert into public.quests(player_id,title,description,category,difficulty,status,experience_reward,gold_reward,
    quest_type,recurrence,source) values (auth.uid(),'Daily','','home','normal','active',60,25,'daily','daily','custom')
    returning id into quest_id;
  insert into public.quest_occurrences(player_id,quest_id,period_key,status,experience_reward,gold_reward)
    values(auth.uid(),quest_id,'day:2026-12-03','active',60,80) returning id into target;
  select date_trunc('milliseconds',updated_at) into timestamp_before from public.characters;
  completion := completion || jsonb_build_object('id',gen_random_uuid(),'questId',quest_id,'occurrenceId',target);
  saved := public.commit_quest_reward(completion,progress,timestamp_before);
  assert (saved->>'goldAwarded')::int=88 and (select status from public.quests where id=quest_id)='active';
  perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
  assert not exists(select 1 from public.inventory_entries where player_id=original_player);
  begin
    perform public.play_gacha(request,'roll');
    raise exception 'accepted another player receipt';
  exception when raise_exception then assert sqlerrm='not_found'; end;
end;
$$;
rollback;
