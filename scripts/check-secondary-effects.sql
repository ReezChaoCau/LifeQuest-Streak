begin;
set local plpgsql.check_asserts = on;
select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
insert into auth.users(id) values (auth.uid());
insert into public.players(id,display_name,gold,lifetime_gold_earned)
values (auth.uid(),'Secondary effect check',0,0);

do $$
declare
  promoted uuid;
  plain uuid;
  seed_with_effect double precision;
  seed_without_effect double precision;
begin
  assert public.secondary_effect_chance('common') = 5;
  assert public.secondary_effect_chance('uncommon') = 15;
  assert public.secondary_effect_chance('rare') = 35;
  assert public.secondary_effect_chance('epic') = 60;
  assert public.secondary_effect_chance('legendary') = 80;

  insert into public.inventory_entries
    (player_id,item_id,quantity,rolled_rarity,bonus_stat,bonus_percent)
  values (auth.uid(),'worn-blade',1,'common','coinBoost',1) returning id into promoted;
  insert into public.inventory_entries
    (player_id,item_id,quantity,rolled_rarity,bonus_stat,bonus_percent)
  values (auth.uid(),'worn-blade',1,'uncommon','coinBoost',1) returning id into plain;

  for i in 0..1000 loop
    perform setseed(i / 1000.0);
    if random()*100 < 15 then seed_with_effect := i / 1000.0; exit; end if;
  end loop;
  perform setseed(seed_with_effect);
  update public.inventory_entries set rolled_rarity = 'uncommon' where id = promoted;
  assert (select secondary_stat is not null and secondary_stat <> bonus_stat
    from public.inventory_entries where id = promoted);

  for i in 0..1000 loop
    perform setseed(i / 1000.0);
    if random()*100 >= 35 then seed_without_effect := i / 1000.0; exit; end if;
  end loop;
  perform setseed(seed_without_effect);
  update public.inventory_entries set rolled_rarity = 'rare' where id = plain;
  assert (select secondary_stat is null and secondary_percent is null
    from public.inventory_entries where id = plain);

  -- The relaxed constraint accepts a valid second effect on every rarity.
  insert into public.inventory_entries
    (player_id,item_id,quantity,rolled_rarity,bonus_stat,bonus_percent,secondary_stat,secondary_percent)
  values (auth.uid(),'worn-blade',1,'common','coinBoost',1,'luckyRoll',1);
end;
$$;
rollback;
