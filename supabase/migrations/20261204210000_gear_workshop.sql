-- Keep the original bonus fields readable by earlier clients.
alter table public.inventory_entries
  add column secondary_stat text,
  add column secondary_percent integer,
  add constraint secondary_rolled_bonus check (
    (secondary_stat is null and secondary_percent is null) or
    (rolled_rarity in ('epic', 'legendary') and rolled_rarity is not null
      and secondary_stat is not null and secondary_stat in ('coinBoost','luckyRoll','doubleStreak')
      and secondary_stat <> bonus_stat and secondary_percent is not null
      and secondary_percent between 1 and case when secondary_stat = 'coinBoost' then 10 else 15 end)
  );

create or replace function public.equipped_bonus(p_stat text) returns integer
language sql stable security invoker set search_path = '' as $$
  select least(case when p_stat = 'coinBoost' then 10 else 15 end,
    coalesce(sum(case when i.bonus_stat = p_stat then i.bonus_percent
                     when i.secondary_stat = p_stat then i.secondary_percent else 0 end), 0))::int
  from public.equipment e join public.inventory_entries i on i.player_id = e.player_id
    and (i.id, i.item_id) in ((e.weapon_entry_id, e.weapon_item_id),
                              (e.armor_entry_id, e.armor_item_id),
                              (e.accessory_entry_id, e.accessory_item_id))
  where e.player_id = auth.uid();
$$;

create function public.gear_result(p_item public.inventory_entries, p_outcome text) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'outcome', p_outcome, 'entryId', p_item.id, 'itemId', p_item.item_id,
    'rarity', p_item.rolled_rarity, 'stat', p_item.bonus_stat, 'percent', p_item.bonus_percent,
    'secondary', case when p_item.secondary_stat is not null then
      jsonb_build_object('stat', p_item.secondary_stat, 'percent', p_item.secondary_percent) end));
$$;

create function public.award_rolled_gear(p_player uuid, p_rarity text) returns jsonb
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
  if tier >= 4 then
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

create table public.gear_workshop_receipts (
  player_id uuid not null references public.players(id) on delete cascade,
  request_id uuid not null,
  arguments jsonb not null,
  results jsonb not null,
  primary key (player_id, request_id)
);
alter table public.gear_workshop_receipts enable row level security;
revoke all on public.gear_workshop_receipts from public, anon, authenticated;

create function public.play_gear_workshop(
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

    -- Each additional material contributes 5 points, with a hard 95% ceiling.
    chance := least(95, (array[80,60,40,20])[tier] + 5 * (material_count - 1));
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
      results := jsonb_build_array(public.gear_result(target, 'upgraded'));
    else
      delete from public.inventory_entries where id = p_target_id and player_id = uid;
      results := jsonb_build_array(public.gear_result(target, 'destroyed'));
    end if;
  else
    raise exception 'request_invalid';
  end if;
  insert into public.gear_workshop_receipts values (uid, p_request_id, request_args, results);
  return results;
end;
$$;

revoke all on function public.award_rolled_gear(uuid,text), public.gear_result(public.inventory_entries,text),
  public.play_gear_workshop(uuid,integer,uuid,text,uuid[]) from public, anon, authenticated;
grant execute on function public.play_gear_workshop(uuid,integer,uuid,text,uuid[]) to authenticated;

-- Keep already opened gifts and receipt retries intact. Align pending gifts with the revised milestones.
update public.streak_gifts
set min_rarity = case milestone_days when 7 then 'common' when 14 then 'uncommon' when 30 then 'rare' else min_rarity end
where claimed_at is null and milestone_days in (7,14,30);

create or replace function public.open_streak_gift(p_gift_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  gift public.streak_gifts%rowtype;
  tiers constant text[] := array['common','uncommon','rare','epic','legendary'];
  allowed_days constant integer[] := array[7,14,30,45,60,90];
  milestone_index integer;
  claimed_count integer;
  active_days integer;
  gift_tier integer;
  draws integer;
  luck integer;
  v_claimed_at timestamptz := now();
  result jsonb;
begin
  perform 1 from public.players where id = uid for update;
  if not found then raise exception 'not_found'; end if;
  select r.result into result from public.streak_gift_receipts r
    where r.player_id = uid and r.gift_id = p_gift_id;
  if found then return result; end if;
  select * into gift from public.streak_gifts g where g.id = p_gift_id and g.player_id = uid;
  if not found or gift.claimed_at is not null then raise exception 'not_found'; end if;
  milestone_index := array_position(allowed_days, gift.milestone_days);
  if milestone_index is null then raise exception 'not_found'; end if;

  -- Streak state is stored by the client. Bound claims against recorded system
  -- dailies on the server, accounting for a day that can contribute at most +2.
  select count(distinct coalesce(c.period_key, (c.completed_at at time zone 'UTC')::date::text))
    into active_days from public.quest_completions c
    join public.quests q on q.id = c.quest_id and q.player_id = uid
    where c.player_id = uid and q.source = 'system' and q.quest_type = 'daily';
  select count(*) into claimed_count from public.streak_gift_receipts r
    where r.player_id = uid and r.milestone_days = gift.milestone_days;
  if active_days < (claimed_count + 1) * ((gift.milestone_days + 1) / 2) then
    raise exception 'not_found';
  end if;

  gift_tier := (array[1,2,3,3,4,5])[milestone_index];
  draws := (array[1,1,2,2,3,3])[milestone_index];
  luck := public.equipped_bonus('luckyRoll');

  result := public.award_rolled_gear(uid, tiers[gift_tier]) ||
    jsonb_build_object('claimedAt', v_claimed_at, 'bonusDraws', draws);
  for draw in 1..draws loop
    perform public.award_rolled_gear(uid, public.gacha_rarity(random() * 100, luck));
  end loop;
  update public.streak_gifts set claimed_at = v_claimed_at where id = p_gift_id;
  insert into public.streak_gift_receipts values (uid, p_gift_id, gift.run_id, gift.milestone_days, result);
  return result;
end;
$$;
