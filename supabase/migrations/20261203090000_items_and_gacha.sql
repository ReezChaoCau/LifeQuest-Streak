-- Rolled copies share a catalog identity, but each has its own permanent bonus.
alter table public.inventory_entries
  drop constraint inventory_entries_player_id_item_id_key,
  add column rolled_rarity text,
  add column bonus_stat text,
  add column bonus_percent integer,
  add constraint rolled_copy check (
    (rolled_rarity is null and bonus_stat is null and bonus_percent is null) or
    (rolled_rarity is not null and rolled_rarity in ('common','uncommon','rare','epic','legendary')
     and bonus_stat is not null and bonus_stat in ('coinBoost','luckyRoll','doubleStreak')
     and bonus_percent is not null and bonus_percent between 1 and
       (case when bonus_stat = 'coinBoost' then 10 else 15 end) and quantity = 1)
  ),
  add unique (player_id, item_id, id);
create unique index inventory_one_shop_copy on public.inventory_entries (player_id, item_id)
  where rolled_rarity is null;

alter table public.equipment
  add column weapon_entry_id uuid,
  add column armor_entry_id uuid,
  add column accessory_entry_id uuid,
  add foreign key (player_id, weapon_item_id, weapon_entry_id) references public.inventory_entries (player_id, item_id, id),
  add foreign key (player_id, armor_item_id, armor_entry_id) references public.inventory_entries (player_id, item_id, id),
  add foreign key (player_id, accessory_item_id, accessory_entry_id) references public.inventory_entries (player_id, item_id, id);

insert into public.items (id, name, description, rarity, slot, strength_bonus, agility_bonus, vitality_bonus, wisdom_bonus)
values ('ember-sabre', 'Ember Sabre', '', 'epic', 'weapon', 3, 2, 0, 0),
       ('astral-mantle', 'Astral Mantle', '', 'legendary', 'armor', 0, 0, 3, 3);

-- Legacy shop/campaign inserts remain valid. Rolled copies can only be mutated by the RPC.
drop policy inventory_all on public.inventory_entries;
create policy inventory_read on public.inventory_entries for select to authenticated using (player_id = (select auth.uid()));
create policy inventory_insert on public.inventory_entries for insert to authenticated
  with check (player_id = (select auth.uid()) and rolled_rarity is null);

create policy inventory_update on public.inventory_entries for update to authenticated
  using (player_id = (select auth.uid()) and rolled_rarity is null)
  with check (player_id = (select auth.uid()) and rolled_rarity is null);
create policy inventory_delete on public.inventory_entries for delete to authenticated
  using (player_id = (select auth.uid()) and rolled_rarity is null);

create table public.gacha_receipts (
  player_id uuid not null references public.players on delete cascade,
  request_id uuid not null,
  action text not null,
  target_id uuid,
  material_id uuid,
  target_rarity text,
  result jsonb not null,
  primary key (player_id, request_id)
);
alter table public.gacha_receipts enable row level security;
revoke all on public.gacha_receipts from public, anon, authenticated;

create function public.equipped_bonus(p_stat text) returns integer
language sql stable security invoker set search_path = '' as $$
  select least(case when p_stat = 'coinBoost' then 10 else 15 end, coalesce(sum(i.bonus_percent), 0))::int
  from public.equipment e join public.inventory_entries i on i.player_id = e.player_id
    and (i.id, i.item_id) in ((e.weapon_entry_id, e.weapon_item_id),
                              (e.armor_entry_id, e.armor_item_id),
                              (e.accessory_entry_id, e.accessory_item_id))
  where e.player_id = auth.uid() and i.bonus_stat = p_stat;
$$;

-- Cutoffs interpolate between 45/33/15/6/1 and 35/28/22/11/4.
create function public.gacha_rarity(p_draw double precision, p_luck integer) returns text
language sql immutable strict set search_path = '' as $$
  select case when p_draw < 45 - 10*w then 'common'
              when p_draw < 78 - 15*w then 'uncommon'
              when p_draw < 93 - 8*w then 'rare'
              when p_draw < 99 - 3*w then 'epic'
              else 'legendary' end
  from (select least(15, greatest(0, p_luck)) / 15.0 as w) luck;
$$;

-- One slot write preserves simultaneous changes to other slots. The wallet lock
-- also orders equip against destructive upgrades and draws that sample Lucky Roll.
create function public.set_equipment_slot(p_slot text, p_entry_id uuid)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  item text;
begin
  perform 1 from public.players where id = uid for update;
  if not found then raise exception 'not_found'; end if;
  if p_slot is null or p_slot not in ('weapon', 'armor', 'accessory') then raise exception 'slot_invalid'; end if;
  if p_entry_id is not null then
    select i.item_id into item from public.inventory_entries i join public.items c on c.id = i.item_id
      where i.id = p_entry_id and i.player_id = uid and c.slot = p_slot;
    if not found then raise exception 'not_owned'; end if;
  end if;
  update public.equipment set
    weapon_item_id = case when p_slot = 'weapon' then item else weapon_item_id end,
    weapon_entry_id = case when p_slot = 'weapon' then p_entry_id else weapon_entry_id end,
    armor_item_id = case when p_slot = 'armor' then item else armor_item_id end,
    armor_entry_id = case when p_slot = 'armor' then p_entry_id else armor_entry_id end,
    accessory_item_id = case when p_slot = 'accessory' then item else accessory_item_id end,
    accessory_entry_id = case when p_slot = 'accessory' then p_entry_id else accessory_entry_id end
  where player_id = uid;
  if not found then raise exception 'not_found'; end if;
end;
$$;

create function public.play_gacha(p_request_id uuid, p_action text,
  p_target_id uuid default null, p_material_id uuid default null, p_target_rarity text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  balance integer;
  receipt public.gacha_receipts%rowtype;
  target public.inventory_entries%rowtype;
  material public.inventory_entries%rowtype;
  tiers constant text[] := array['common','uncommon','rare','epic','legendary'];
  tier integer;
  draw_rarity text;
  item text;
  stat text;
  power integer;
  cap integer;
  outcome text;
  result jsonb;
begin
  select gold into balance from public.players where id = uid for update;
  if not found then raise exception 'not_found'; end if;
  if p_request_id is null then raise exception 'request_invalid'; end if;
  select * into receipt from public.gacha_receipts where player_id = uid and request_id = p_request_id;
  if found then
    if (receipt.action, receipt.target_id, receipt.material_id, receipt.target_rarity) is distinct from
       (p_action, p_target_id, p_material_id, p_target_rarity) then raise exception 'request_invalid'; end if;
    return receipt.result;
  end if;

  if p_action = 'roll' and p_target_id is null and p_material_id is null and p_target_rarity is null then
    if balance < 50 then raise exception 'gold_short'; end if;
    draw_rarity := public.gacha_rarity(random() * 100, public.equipped_bonus('luckyRoll'));
    select id into strict item from public.items where items.rarity = draw_rarity and slot is not null
      order by random() limit 1;
    tier := array_position(tiers, draw_rarity);
    stat := (array['coinBoost','luckyRoll','doubleStreak'])[1 + floor(random()*3)::int];
    cap := case when stat = 'coinBoost' then 10 else 15 end;
    power := 1 + floor(random() * tier * cap / 5)::int;
    insert into public.inventory_entries (player_id, item_id, quantity, rolled_rarity, bonus_stat, bonus_percent)
      values (uid, item, 1, draw_rarity, stat, power) returning * into target;
    update public.players set gold = gold - 50, updated_at = now() where id = uid;
    outcome := 'rolled';
  elsif p_action = 'upgrade' and p_target_id is not null and p_material_id is not null then
    select * into target from public.inventory_entries where player_id = uid and id = p_target_id;
    select * into material from public.inventory_entries where player_id = uid and id = p_material_id;
    if target.rolled_rarity is null or material.rolled_rarity is null or target.id = material.id
       or target.item_id <> material.item_id then raise exception 'invalid_material'; end if;
    if exists (select 1 from public.equipment where player_id = uid and
        (weapon_entry_id in (target.id, material.id) or armor_entry_id in (target.id, material.id)
         or accessory_entry_id in (target.id, material.id))) then raise exception 'upgrade_equipped'; end if;
    if target.rolled_rarity is distinct from p_target_rarity then raise exception 'target_changed'; end if;
    tier := array_position(tiers, target.rolled_rarity);
    if tier = 5 then raise exception 'max_rarity'; end if;
    delete from public.inventory_entries where id = material.id;
    if random()*100 < (array[80,60,40,20])[tier] then
      cap := case when target.bonus_stat = 'coinBoost' then 10 else 15 end;
      update public.inventory_entries set rolled_rarity = tiers[tier+1],
        bonus_percent = least(cap, bonus_percent + cap/5) where id = target.id returning * into target;
      outcome := 'upgraded';
    else
      delete from public.inventory_entries where id = target.id;
      outcome := 'destroyed';
    end if;
  else
    raise exception 'request_invalid';
  end if;

  result := jsonb_build_object('outcome', outcome, 'entryId', target.id, 'itemId', target.item_id,
    'rarity', target.rolled_rarity, 'stat', target.bonus_stat, 'percent', target.bonus_percent);
  insert into public.gacha_receipts values (uid, p_request_id, p_action, p_target_id, p_material_id, p_target_rarity, result);
  return result;
end;
$$;

revoke all on function public.play_gacha(uuid,text,uuid,uuid,text), public.set_equipment_slot(text,uuid),
  public.equipped_bonus(text), public.gacha_rarity(double precision,integer) from public, anon;
grant execute on function public.play_gacha(uuid,text,uuid,uuid,text), public.set_equipment_slot(text,uuid),
  public.equipped_bonus(text), public.gacha_rarity(double precision,integer) to authenticated;

-- Campaign, achievements and shop use the same wallet as rolls. Apply their
-- relative changes under the row lock so a stale snapshot cannot refund a draw.
create function public.change_gold(p_gold_delta integer, p_earned_delta integer)
returns public.players language plpgsql security invoker set search_path = '' as $$
declare
  saved public.players%rowtype;
begin
  update public.players set gold = gold + p_gold_delta,
    lifetime_gold_earned = lifetime_gold_earned + p_earned_delta, updated_at = now()
    where id = auth.uid() and gold + p_gold_delta >= 0 and p_earned_delta >= 0 returning * into saved;
  if not found then raise exception 'gold_short'; end if;
  return saved;
end;
$$;

-- The first successful completion snapshots the equipped bonus. Duplicate completion
-- rows, stale character progression or an inactive quest roll back the entire grant.
create function public.commit_quest_reward(p_completion jsonb, p_progress jsonb, p_previous_update timestamptz)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  q public.quests%rowtype;
  occ public.quest_occurrences%rowtype;
  occurrence uuid := (p_completion->>'occurrenceId')::uuid;
  finished timestamptz := (p_completion->>'completedAt')::timestamptz;
  base_gold integer;
  awarded integer;
  saved public.players%rowtype;
begin
  perform 1 from public.players where id = uid for update;
  if not found then raise exception 'not_found'; end if;
  select * into q from public.quests where id = (p_completion->>'questId')::uuid and player_id = uid for update;
  if not found or q.archived_at is not null or q.status <> 'active' then raise exception 'already_complete'; end if;
  if q.recurrence = 'none' then
    if occurrence is not null then raise exception 'already_complete'; end if;
    update public.quests set status = 'completed', completed_at = finished, updated_at = finished where id = q.id;
    base_gold := q.gold_reward;
  else
    update public.quest_occurrences set status = 'completed', completed_at = finished
      where id = occurrence and quest_id = q.id and player_id = uid and status = 'active' returning * into occ;
    if not found then raise exception 'already_complete'; end if;
    base_gold := occ.gold_reward;
  end if;

  update public.characters set level = (p_progress->>'level')::integer,
    experience = (p_progress->>'experience')::integer,
    unspent_stat_points = (p_progress->>'unspentStatPoints')::integer,
    unspent_skill_points = (p_progress->>'unspentSkillPoints')::integer, updated_at = finished
    where player_id = uid and date_trunc('milliseconds', updated_at) = p_previous_update;
  if not found then raise exception 'character_changed'; end if;

  awarded := base_gold + floor(base_gold::numeric * public.equipped_bonus('coinBoost') / 100)::integer;
  insert into public.quest_completions (id, quest_id, player_id, occurrence_id, experience_awarded,
    gold_awarded, base_experience, bonus_experience, bonus_lines, completed_at, quest_type, category, period_key)
    values ((p_completion->>'id')::uuid, q.id, uid, occurrence, (p_completion->>'experienceAwarded')::integer,
      awarded, (p_completion->>'baseExperience')::integer, (p_completion->>'bonusExperience')::integer,
      p_completion->'bonusLines', finished, q.quest_type, q.category, occ.period_key);
  saved := public.change_gold(awarded, awarded);
  return jsonb_build_object('player', to_jsonb(saved), 'goldAwarded', awarded);
end;
$$;
revoke all on function public.change_gold(integer,integer), public.commit_quest_reward(jsonb,jsonb,timestamptz) from public, anon;
grant execute on function public.change_gold(integer,integer), public.commit_quest_reward(jsonb,jsonb,timestamptz) to authenticated;

create function public.buy_shop_item(p_item_id text) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  price integer;
begin
  perform 1 from public.players where id = auth.uid() for update;
  select gold_value into price from public.items where id = p_item_id and gold_value > 0;
  if not found then raise exception 'item_unknown'; end if;
  if exists (select 1 from public.inventory_entries where player_id = auth.uid() and item_id = p_item_id)
    then raise exception 'already_owned'; end if;
  perform public.change_gold(-price, 0);
  insert into public.inventory_entries(player_id,item_id,quantity) values (auth.uid(),p_item_id,1);
end;
$$;
revoke all on function public.buy_shop_item(text) from public, anon;
grant execute on function public.buy_shop_item(text) to authenticated;

-- Collection milestones can open from either a roll or a purchase. Persist the
-- unique unlocks and their gold/level changes together before publishing the notice.
create function public.claim_milestones(p_unlocks jsonb, p_progress jsonb, p_previous_update timestamptz)
returns public.players language plpgsql security invoker set search_path = '' as $$
declare
  saved public.players%rowtype;
  grant_gold integer;
begin
  perform 1 from public.players where id = auth.uid() for update;
  with inserted as (
    insert into public.achievement_unlocks(player_id,achievement_id,milestone_id,unlocked_at,gold_awarded,experience_awarded)
    select auth.uid(), u."achievementId", u."milestoneId", u."unlockedAt", u."goldAwarded", u."experienceAwarded"
    from jsonb_to_recordset(p_unlocks) as u("achievementId" text, "milestoneId" text,
      "unlockedAt" timestamptz, "goldAwarded" integer, "experienceAwarded" integer)
    returning gold_awarded
  ) select sum(gold_awarded) into strict grant_gold from inserted;
  update public.characters set level = (p_progress->>'level')::int, experience = (p_progress->>'experience')::int,
    unspent_stat_points = (p_progress->>'unspentStatPoints')::int,
    unspent_skill_points = (p_progress->>'unspentSkillPoints')::int,
    updated_at = (p_progress->>'updatedAt')::timestamptz
    where player_id = auth.uid() and date_trunc('milliseconds', updated_at) = p_previous_update;
  if not found then raise exception 'character_changed'; end if;
  saved := public.change_gold(grant_gold, grant_gold);
  return saved;
end;
$$;
revoke all on function public.claim_milestones(jsonb,jsonb,timestamptz) from public, anon;
grant execute on function public.claim_milestones(jsonb,jsonb,timestamptz) to authenticated;
