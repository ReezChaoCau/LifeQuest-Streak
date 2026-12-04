begin;
set local plpgsql.check_asserts = on;
select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
insert into auth.users(id) values (auth.uid());
insert into public.players(id,display_name,gold,lifetime_gold_earned) values (auth.uid(),'Upgrade protection check',0,0);
insert into public.equipment(player_id) values (auth.uid());
create function public.check_upgrade_protection() returns void language plpgsql security definer set search_path = '' as $$
declare
  request uuid;
  base uuid;
  material uuid;
  outcome jsonb;
  high_seed double precision;
  low_seed double precision;
begin
  assert public.get_upgrade_failure_streak() = 0;
  -- Force a loss for every tier-specific chance, even after the maximum bonus.
  for i in 0..1000 loop
    perform setseed(i / 1000.0);
    if random() > 0.95 then high_seed := i / 1000.0; exit; end if;
  end loop;
  assert high_seed is not null;
  for i in 0..1000 loop
    perform setseed(i / 1000.0);
    if random() < 0.2 then low_seed := i / 1000.0; exit; end if;
  end loop;
  assert low_seed is not null;

  for n in 1..7 loop
    insert into public.inventory_entries (player_id,item_id,quantity,rolled_rarity,bonus_stat,bonus_percent)
    values (auth.uid(),'ember-sabre',1,'epic','coinBoost',2) returning id into base;
    insert into public.inventory_entries (player_id,item_id,quantity,rolled_rarity,bonus_stat,bonus_percent)
    values (auth.uid(),'ember-sabre',1,'epic','coinBoost',2) returning id into material;
    request := gen_random_uuid();
    perform setseed(high_seed);
    outcome := public.play_gear_workshop(request,null,base,'epic',array[material]);
    assert outcome->0->>'outcome' = 'destroyed';
    assert public.get_upgrade_failure_streak() = least(6,n);
    assert public.play_gear_workshop(request,null,base,'epic',array[material]) = outcome;
    assert public.get_upgrade_failure_streak() = least(6,n);
  end loop;
  insert into public.inventory_entries (player_id,item_id,quantity,rolled_rarity,bonus_stat,bonus_percent)
  values (auth.uid(),'ember-sabre',1,'epic','coinBoost',2) returning id into base;
  insert into public.inventory_entries (player_id,item_id,quantity,rolled_rarity,bonus_stat,bonus_percent)
  values (auth.uid(),'ember-sabre',1,'epic','coinBoost',2) returning id into material;
  perform setseed(low_seed);
  outcome := public.play_gear_workshop(gen_random_uuid(),null,base,'epic',array[material]);
  assert outcome->0->>'outcome' = 'upgraded';
  assert public.get_upgrade_failure_streak() = 0;
end;
$$;
set local role authenticated;
select public.check_upgrade_protection();
rollback;
