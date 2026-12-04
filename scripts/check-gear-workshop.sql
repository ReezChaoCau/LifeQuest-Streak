-- Run against a local database with all migrations applied.
begin;
set local plpgsql.check_asserts = on;
select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
insert into auth.users(id) values (auth.uid());
insert into public.players(id,display_name,gold,lifetime_gold_earned) values (auth.uid(),'Workshop test',750,2000);
insert into public.equipment(player_id) values (auth.uid());
insert into public.inventory_entries(id,player_id,item_id,quantity,rolled_rarity,bonus_stat,bonus_percent)
values
  ('00000000-0000-4000-8000-000000000001',auth.uid(),'oak-staff',1,'rare','coinBoost',4),
  ('00000000-0000-4000-8000-000000000002',auth.uid(),'oak-staff',1,'uncommon','coinBoost',3),
  ('00000000-0000-4000-8000-000000000003',auth.uid(),'oak-staff',1,'common','luckyRoll',2),
  ('00000000-0000-4000-8000-000000000004',auth.uid(),'worn-blade',1,'common','coinBoost',1);
set local role authenticated;
do $$
declare
  target uuid := '00000000-0000-4000-8000-000000000001';
  first_copy uuid := '00000000-0000-4000-8000-000000000002';
  second_copy uuid := '00000000-0000-4000-8000-000000000003';
  other_item uuid := '00000000-0000-4000-8000-000000000004';
  request uuid := gen_random_uuid();
  roll_result jsonb;
  upgraded jsonb;
  seed double precision;
begin
  roll_result := public.play_gear_workshop(request, 5, null, null, '{}');
  assert jsonb_array_length(roll_result) = 5;
  assert (select gold = 500 and lifetime_gold_earned = 2000 from public.players);
  assert public.play_gear_workshop(request, 5, null, null, '{}') = roll_result;
  assert (select count(*) = 9 from public.inventory_entries);
  begin
    perform public.play_gear_workshop(request, 10, null, null, '{}');
    raise exception 'receipt was reused with different arguments';
  exception when raise_exception then assert sqlerrm = 'request_invalid'; end;
  roll_result := public.play_gear_workshop(gen_random_uuid(), 10, null, null, '{}');
  assert jsonb_array_length(roll_result) = 10;
  assert (select gold = 0 and lifetime_gold_earned = 2000 from public.players);
  begin
    perform public.play_gear_workshop(gen_random_uuid(), 1, null, null, '{}');
    raise exception 'accepted insufficient funds';
  exception when raise_exception then assert sqlerrm = 'gold_short'; end;
  assert (select count(*) = 19 from public.inventory_entries);

  begin
    perform public.play_gear_workshop(gen_random_uuid(), null, target, 'rare', array[first_copy,first_copy]);
    raise exception 'same copy was counted twice';
  exception when raise_exception then assert sqlerrm = 'invalid_material'; end;
  begin
    perform public.play_gear_workshop(gen_random_uuid(), null, target, 'rare', array[first_copy,other_item]);
    raise exception 'different item was accepted';
  exception when raise_exception then assert sqlerrm = 'invalid_material'; end;

  perform public.set_equipment_slot('weapon', first_copy);
  begin
    perform public.play_gear_workshop(gen_random_uuid(), null, target, 'rare', array[first_copy,second_copy]);
    raise exception 'equipped material was accepted';
  exception when raise_exception then assert sqlerrm = 'upgrade_equipped'; end;
  perform public.set_equipment_slot('weapon', null);
  assert (select count(*) = 19 from public.inventory_entries);

  -- Pick a deterministic draw that succeeds at 45% but would fail at the 40% base.
  for i in 0..1000 loop
    seed := i / 1000.0;
    perform setseed(seed);
    if random() >= 0.4 then
      perform setseed(seed);
      exit when random() < 0.45;
    end if;
  end loop;
  perform setseed(seed);
  request := gen_random_uuid();
  upgraded := public.play_gear_workshop(request, null, target, 'rare', array[first_copy,second_copy]);
  assert upgraded->0->>'outcome' = 'upgraded' and upgraded->0->>'rarity' = 'epic';
  assert (upgraded->0->>'percent')::int = 6;
  assert upgraded->0->'secondary' is null or upgraded->0->'secondary'->>'stat' <> 'coinBoost';
  assert public.play_gear_workshop(request, null, target, 'rare', array[second_copy,first_copy]) = upgraded;
  assert (select count(*) = 17 from public.inventory_entries);
  perform public.set_equipment_slot('weapon', target);
  assert public.equipped_bonus('coinBoost') = 6;
  if upgraded->0->'secondary' is not null then
    assert public.equipped_bonus(upgraded->0->'secondary'->>'stat') > 0;
  end if;
end;
$$;
rollback;
