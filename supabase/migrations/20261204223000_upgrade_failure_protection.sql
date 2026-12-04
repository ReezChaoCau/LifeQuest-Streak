-- Account-wide upgrade protection. Counts begin at zero for existing saves.
-- Receipts remain idempotent: a repeated request returns above the roll branch.
create table public.gear_upgrade_pity (
  player_id uuid primary key references public.players(id) on delete cascade,
  consecutive_failures integer not null default 0 check (consecutive_failures between 0 and 6)
);
alter table public.gear_upgrade_pity enable row level security;
revoke all on public.gear_upgrade_pity from public, anon, authenticated;

create function public.get_upgrade_failure_streak() returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce((select consecutive_failures from public.gear_upgrade_pity
    where player_id = auth.uid()), 0);
$$;
revoke all on function public.get_upgrade_failure_streak() from public, anon, authenticated;
grant execute on function public.get_upgrade_failure_streak() to authenticated;

create or replace function public.play_gear_workshop(
  p_request_id uuid, p_roll_count integer, p_target_id uuid, p_target_rarity text, p_material_ids uuid[]
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  balance integer;
  material_ids uuid[];
  material_count integer;
  request_args jsonb;
  receipt public.gear_workshop_receipts;
  results jsonb := '[]'::jsonb;
  targets constant text[] := array['common','uncommon','rare','epic','legendary'];
  target public.inventory_entries;
  tier integer;
  chance integer;
  failures integer;
  extra_stat text;
  extra_power integer;
  luck integer;
begin
  if p_request_id is null then raise exception 'request_invalid'; end if;
  select gold into balance from public.players where id = uid for update;
  if not found then raise exception 'not_found'; end if;
  select coalesce(array_agg(m order by m), '{}'::uuid[]) into material_ids
    from unnest(coalesce(p_material_ids, '{}'::uuid[])) as input(m);
  material_count := cardinality(material_ids);
  request_args := jsonb_build_array(p_roll_count, p_target_id, p_target_rarity, material_ids);

  select * into receipt from public.gear_workshop_receipts where player_id = uid and request_id = p_request_id;
  if found then
    if receipt.arguments <> request_args then raise exception 'request_invalid'; end if;
    return receipt.results;
  end if;

  if p_roll_count in (1, 5, 10) and p_target_id is null and p_target_rarity is null and material_count = 0 then
    if balance < 50 * p_roll_count then raise exception 'gold_short'; end if;
    luck := public.equipped_bonus('luckyRoll');
    for n in 1..p_roll_count loop
      results := results || jsonb_build_array(public.award_rolled_gear(uid, public.gacha_rarity(random()*100, luck)));
    end loop;
    update public.players set gold = gold - 50 * p_roll_count, updated_at = now() where id = uid;
  elsif p_roll_count is null and p_target_id is not null and p_target_rarity is not null then
    if material_count not between 1 and 4 or p_target_id = any(material_ids) then
      raise exception 'invalid_material';
    end if;
    select * into target from public.inventory_entries where id = p_target_id and player_id = uid;
    if target.rolled_rarity is null or material_count <> (
      select count(*) from public.inventory_entries
      where id = any(material_ids) and player_id = uid and item_id = target.item_id and rolled_rarity is not null
    ) then raise exception 'invalid_material'; end if;
    if exists (select 1 from public.equipment where player_id = uid and
      array[weapon_entry_id, armor_entry_id, accessory_entry_id] && array_append(material_ids, p_target_id)
    ) then raise exception 'upgrade_equipped'; end if;
    if target.rolled_rarity <> p_target_rarity then raise exception 'target_changed'; end if;
    tier := array_position(targets, target.rolled_rarity);
    if tier = 5 then raise exception 'max_rarity'; end if;

    -- Lock the account row before reading and updating the failure streak.
    insert into public.gear_upgrade_pity (player_id) values (uid) on conflict do nothing;
    select consecutive_failures into failures from public.gear_upgrade_pity
      where player_id = uid for update;
    chance := least(95, (array[80,60,40,20])[tier] + 5 * (material_count - 1)
      + least(20, greatest(0, failures - 2) * 5));
    delete from public.inventory_entries where player_id = uid and id = any(material_ids);
    if random()*100 < chance then
      extra_stat := target.secondary_stat;
      extra_power := target.secondary_percent;
      if tier >= 3 and extra_stat is null then
        extra_stat := (array_remove(array['coinBoost','luckyRoll','doubleStreak'], target.bonus_stat))[1 + floor(random()*2)::int];
        extra_power := 1;
      end if;
      update public.inventory_entries set rolled_rarity = targets[tier+1],
        bonus_percent = case when bonus_stat = 'coinBoost' then least(10, bonus_percent + 2)
                             else least(15, bonus_percent + 3) end,
        secondary_stat = extra_stat, secondary_percent = extra_power
      where id = p_target_id and player_id = uid returning * into target;
      update public.gear_upgrade_pity set consecutive_failures = 0 where player_id = uid;
      results := jsonb_build_array(public.gear_result(target, 'upgraded'));
    else
      delete from public.inventory_entries where id = p_target_id and player_id = uid;
      update public.gear_upgrade_pity set consecutive_failures = least(6, consecutive_failures + 1) where player_id = uid;
      results := jsonb_build_array(public.gear_result(target, 'destroyed'));
    end if;
  else
    raise exception 'request_invalid';
  end if;
  insert into public.gear_workshop_receipts values (uid, p_request_id, request_args, results);
  return results;
end;
$$;
