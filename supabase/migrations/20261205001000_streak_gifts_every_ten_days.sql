-- Align unclaimed gifts with the revised milestone schedule. Opened receipts remain intact.
delete from public.streak_gifts where milestone_days = 45 and claimed_at is null;

create or replace function public.open_streak_gift(p_gift_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  gift public.streak_gifts%rowtype;
  tiers constant text[] := array['common','uncommon','rare','epic','legendary'];
  gift_tier integer;
  draws integer;
  claimed_count integer;
  active_days integer;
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
  gift_tier := case gift.milestone_days
    when 1 then 1 when 3 then 1 when 7 then 1 when 14 then 2
    when 30 then 3 when 60 then 4 when 90 then 5 when 100 then 5
    else case when gift.milestone_days > 100 and gift.milestone_days % 10 = 0 then 5 end
  end;
  if gift_tier is null then raise exception 'not_found'; end if;
  draws := case when gift.milestone_days >= 60 then 3
    when gift.milestone_days = 30 then 2 else 1 end;

  select count(distinct coalesce(c.period_key, (c.completed_at at time zone 'UTC')::date::text))
    into active_days from public.quest_completions c
    join public.quests q on q.id = c.quest_id and q.player_id = uid
    where c.player_id = uid and q.source = 'system' and q.quest_type = 'daily';
  select count(*) into claimed_count from public.streak_gift_receipts r
    where r.player_id = uid and r.milestone_days = gift.milestone_days;
  if active_days < (claimed_count + 1) * ((gift.milestone_days + 1) / 2) then
    raise exception 'not_found';
  end if;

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
