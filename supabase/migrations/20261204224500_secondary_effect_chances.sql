-- Every rarity can roll a second effect. Higher rarities are more likely to do so.
alter table public.inventory_entries drop constraint if exists secondary_rolled_bonus;
alter table public.inventory_entries add constraint secondary_rolled_bonus check (
  (secondary_stat is null and secondary_percent is null) or
  (rolled_rarity is not null
    and secondary_stat is not null and secondary_stat in ('coinBoost','luckyRoll','doubleStreak')
    and secondary_stat <> bonus_stat and secondary_percent is not null
    and secondary_percent between 1 and case when secondary_stat = 'coinBoost' then 10 else 15 end)
);

create or replace function public.secondary_effect_chance(p_rarity text) returns integer
language sql immutable set search_path = '' as $$
  select case p_rarity
    when 'common' then 5
    when 'uncommon' then 15
    when 'rare' then 35
    when 'epic' then 60
    when 'legendary' then 80
    else 0
  end;
$$;
revoke all on function public.secondary_effect_chance(text) from public, anon, authenticated;

create or replace function public.award_rolled_gear(p_player uuid, p_rarity text) returns jsonb
language plpgsql set search_path = '' as $$
declare
  stats constant text[] := array['coinBoost','luckyRoll','doubleStreak'];
  tier integer := array_position(array['common','uncommon','rare','epic','legendary'], p_rarity);
  item text;
  primary_stat text := stats[1 + floor(random()*3)::int];
  extra_stat text;
  extra_power integer;
  awarded public.inventory_entries;
begin
  select id into strict item from public.items
    where rarity = p_rarity and slot is not null order by random() limit 1;
  if random()*100 < public.secondary_effect_chance(p_rarity) then
    extra_stat := (array_remove(stats, primary_stat))[1 + floor(random()*2)::int];
    extra_power := 1 + floor(random() * tier * (case when extra_stat = 'coinBoost' then 1 else 2 end))::int;
  end if;
  insert into public.inventory_entries (player_id, item_id, quantity, rolled_rarity,
    bonus_stat, bonus_percent, secondary_stat, secondary_percent)
  values (p_player, item, 1, p_rarity, primary_stat,
    1 + floor(random() * tier * (case when primary_stat = 'coinBoost' then 2 else 3 end))::int,
    extra_stat, extra_power) returning * into awarded;
  return public.gear_result(awarded, 'rolled');
end;
$$;

-- play_gear_workshop already retains an existing second effect. When a copy without
-- one moves to a higher rarity, replace its former Epic/Legendary-only rule with
-- the same rarity chance used by a fresh draw.
create or replace function public.apply_upgrade_secondary_chance() returns trigger
language plpgsql set search_path = '' as $$
declare
  tier integer := array_position(array['common','uncommon','rare','epic','legendary'], new.rolled_rarity);
  stats constant text[] := array['coinBoost','luckyRoll','doubleStreak'];
begin
  if old.secondary_stat is null and old.rolled_rarity is distinct from new.rolled_rarity then
    new.secondary_stat := null;
    new.secondary_percent := null;
    if random()*100 < public.secondary_effect_chance(new.rolled_rarity) then
      new.secondary_stat := (array_remove(stats, new.bonus_stat))[1 + floor(random()*2)::int];
      new.secondary_percent := 1 + floor(random() * tier
        * (case when new.secondary_stat = 'coinBoost' then 1 else 2 end))::int;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.apply_upgrade_secondary_chance() from public, anon, authenticated;

drop trigger if exists inventory_upgrade_secondary_chance on public.inventory_entries;
create trigger inventory_upgrade_secondary_chance
before update of rolled_rarity on public.inventory_entries
for each row execute function public.apply_upgrade_secondary_chance();
