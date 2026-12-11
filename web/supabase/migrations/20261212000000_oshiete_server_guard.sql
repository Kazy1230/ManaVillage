-- おしえて英語:サーバーが持つ「解決した質問」の記録(2026-12-12 草案。まだ本番に流していない。Kaz の確認後に流す)
-- 目的:ブラウザの JS を書きかえられても、「1日3問」「解決ずみ」「順番」を守れるようにする。
--   oshiete_progress.state(done・dayCount)は表示用のまま。クライアントが好きに書けるので、判定の根拠にしない。
--   判定の根拠は、この表(サーバーだけが書ける)。

-- ============ 解決した質問 ============
create table public.oshiete_solved (
  user_id uuid not null references auth.users (id) on delete cascade,
  -- 質問の番号(web/src/lib/oshiete/talks.ts の TALKS の並び)
  talk_index smallint not null check (talk_index between 0 and 999),
  -- 解決した日(日本時間の朝7時区切り。web/src/lib/oshiete/config.ts の dayKey と同じ)
  solved_day date not null,
  solved_at timestamptz not null default now(),
  primary key (user_id, talk_index)
);
create index oshiete_solved_day_idx on public.oshiete_solved (user_id, solved_day);

alter table public.oshiete_solved enable row level security;
-- ポリシーなし = anon / authenticated からは読めも書けもしない(サーバーが秘密鍵で読み書きする)
revoke all on public.oshiete_solved from anon, authenticated;

-- ============ 解決を1件記録する ============
-- 戻り値:'ok'(記録した)/ 'already'(もう解決ずみ)/ 'limit'(今日の上限に達している)
-- 同じ人の同時の呼び出しが上限を超えないように、人ごとにロックしてから数える
create function public.oshiete_record_solved(p_user uuid, p_index integer, p_day date, p_limit integer)
returns text
language plpgsql
security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user::text, 0));
  if exists (select 1 from public.oshiete_solved where user_id = p_user and talk_index = p_index) then
    return 'already';
  end if;
  if (select count(*) from public.oshiete_solved where user_id = p_user and solved_day = p_day) >= p_limit then
    return 'limit';
  end if;
  insert into public.oshiete_solved (user_id, talk_index, solved_day) values (p_user, p_index, p_day);
  return 'ok';
end;
$$;
revoke execute on function public.oshiete_record_solved(uuid, integer, date, integer) from public, anon, authenticated;
grant execute on function public.oshiete_record_solved(uuid, integer, date, integer) to service_role;

-- ============ 今ある進み具合から、解決の記録を作る(1回だけ流す) ============
-- 今の state.done(クライアントが書いたもの)を、そのまま最初の記録にする。
--  ・版のない state(3人・40問のころ)は、web/src/lib/oshiete/state.ts の読み替えと同じにする(39 → 40、38 が解決ずみなら 39 も)
--  ・解決した日は state.solvedAt(ミリ秒)から。なければ 1970-01-01(今日の数には入らない)
with src as (
  select p.user_id,
         e.key::int as old_idx,
         case when p.state->>'v' ~ '^[0-9]{1,3}$' then (p.state->>'v')::int else 1 end as v,
         p.state->'solvedAt'->>e.key as sat
  from public.oshiete_progress p,
       lateral jsonb_each_text(case when jsonb_typeof(p.state->'done') = 'object' then p.state->'done' else '{}'::jsonb end) e
  where e.value = 'true' and e.key ~ '^[0-9]{1,3}$'
), mapped as (
  select user_id, case when v < 2 and old_idx = 39 then 40 else old_idx end as idx, sat from src
  union all
  select user_id, 39, sat from src where v < 2 and old_idx = 38
)
insert into public.oshiete_solved (user_id, talk_index, solved_day)
select user_id, idx,
       coalesce(
         case when sat ~ '^[0-9]{10,14}$'
              then ((to_timestamp(sat::bigint / 1000.0) at time zone 'Asia/Tokyo') - interval '7 hours')::date end,
         date '1970-01-01')
from mapped
where idx between 0 and 999
on conflict do nothing;
