grant select, insert, update on public.streak_states, public.streak_gifts to authenticated;
grant select, insert, update, delete on public.streak_recoveries to authenticated;

create table public.streak_gift_receipts (
  player_id uuid not null references public.players(id) on delete cascade,
  gift_id uuid not null,
  run_id uuid not null,
  milestone_days integer not null,
  result jsonb not null,
  primary key (player_id, gift_id),
  unique (player_id, run_id, milestone_days)
);
alter table public.streak_gift_receipts enable row level security;
revoke all on public.streak_gift_receipts from public, anon, authenticated;
revoke update, delete on public.streak_gifts from authenticated;

create function public.open_streak_gift(p_gift_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  gift public.streak_gifts%rowtype;
  tiers constant text[] := array['common','uncommon','rare','epic','legendary'];
  allowed_days constant integer[] := array[7,14,30,45,60,90];
  milestone_index integer;
  claimed_count integer;
  active_days integer;
  minimum_tier integer;
  draws integer;
  tier integer;
  luck integer;
  item text;
  stat text;
  power integer;
  entry uuid;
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

  minimum_tier := (array[2,1,1,3,4,5])[milestone_index];
  draws := (array[1,1,2,2,3,3])[milestone_index];
  luck := public.equipped_bonus('luckyRoll');
  for draw in 0..draws loop
    tier := array_position(tiers, public.gacha_rarity(random() * 100, luck));
    if draw = 0 then tier := greatest(minimum_tier, tier); end if;
    select id into strict item from public.items
      where rarity = tiers[tier] and slot is not null order by random() limit 1;
    stat := (array['coinBoost','luckyRoll','doubleStreak'])[1 + floor(random()*3)::int];
    power := 1 + floor(random() * tier * (case when stat = 'coinBoost' then 2 else 3 end))::int;
    insert into public.inventory_entries(player_id,item_id,quantity,rolled_rarity,bonus_stat,bonus_percent)
      values (uid,item,1,tiers[tier],stat,power) returning id into entry;
    if draw = 0 then
      result := jsonb_build_object('claimedAt', v_claimed_at, 'bonusDraws', draws, 'outcome', 'rolled',
        'entryId', entry, 'itemId', item, 'rarity', tiers[tier], 'stat', stat, 'percent', power);
    end if;
  end loop;
  update public.streak_gifts set claimed_at = v_claimed_at where id = p_gift_id;
  insert into public.streak_gift_receipts values (uid, p_gift_id, gift.run_id, gift.milestone_days, result);
  return result;
end;
$$;

create function public.commit_streak_recovery(p_state jsonb, p_recovery jsonb, p_previous_state jsonb)
returns public.players language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  state public.streak_states := jsonb_populate_record(null::public.streak_states, p_state);
  recovery public.streak_recoveries := jsonb_populate_record(null::public.streak_recoveries, p_recovery);
  previous public.streak_states := jsonb_populate_record(null::public.streak_states, p_previous_state);
  saved public.players;
  stored public.streak_states;
begin
  select * into saved from public.players where id = uid for update;
  if not found or state.player_id is distinct from uid or recovery.player_id is distinct from uid
     or recovery.status is distinct from 'completed' or recovery.completed_at is null then
    raise exception 'not_found';
  end if;
  select * into stored from public.streak_states where player_id = uid for update;
  if not found or stored is distinct from previous then raise exception 'streak_not_recoverable'; end if;
  if recovery.method = 'shield_gold' then
    if saved.gold < 1000 then raise exception 'not_enough_gold'; end if;
    saved := public.change_gold(-1000, 0);
  end if;
  insert into public.streak_recoveries select recovery.*
    on conflict (id) do update set status = excluded.status, restored_streak = excluded.restored_streak,
      gold_spent = excluded.gold_spent, completed_at = excluded.completed_at
    where streak_recoveries.status = 'pending';
  if not found then raise exception 'streak_not_recoverable'; end if;
  update public.streak_states set current_streak = state.current_streak,
    best_streak = state.best_streak, last_active_on = state.last_active_on, run_id = state.run_id,
    broken_streak = state.broken_streak, broken_run_id = state.broken_run_id,
    missed_on = state.missed_on, updated_at = state.updated_at where player_id = uid;
  return saved;
end;
$$;

revoke all on function public.open_streak_gift(uuid), public.commit_streak_recovery(jsonb,jsonb,jsonb) from public, anon;
grant execute on function public.open_streak_gift(uuid), public.commit_streak_recovery(jsonb,jsonb,jsonb) to authenticated;
