// おしえて英語:サーバー側の守りの決まり(ブラウザの進み具合 state.done・dayCount は使わない)。
// 外のものを import しない(node で直接テストできるように)。テスト:web/scripts/test-oshiete-guard.mjs
// 判定の根拠は、サーバーの記録(oshiete_solved)だけ。

export type ServerRecord = { solved: ReadonlySet<number>; today: number };
export type Recorded = "ok" | "already" | "limit";
export type Store = {
  // その人の記録。読めなかったとき(表がまだないなど)は null
  load(userId: string, day: string): Promise<ServerRecord | null>;
  // 解決を1件記録する(人ごとに順番に処理され、上限を超えない)。記録できなかったときは null
  record(userId: string, index: number, day: string): Promise<Recorded | null>;
};
export type Gate = { ok: true; failOpen?: boolean } | { ok: false; reason: "solved" | "limit" | "order" | "unsolved" };

// 今日まだ答えられる質問の番号(アプリの一覧と同じ:解決していないトークを前から、今日の残りの数だけ)
export function openFor(solved: ReadonlySet<number>, today: number, total: number, daily: number): number[] {
  const rest = daily - Math.min(today, daily);
  const list: number[] = [];
  for (let k = 0; k < total && list.length < rest; k++) if (!solved.has(k)) list.push(k);
  return list;
}

// この質問に、今日この人が答えてよいか(解決ずみでない・今日の残りがある・順番)
export async function checkBefore(store: Store, userId: string, index: number, day: string, total: number, daily: number): Promise<Gate> {
  const rec = await store.load(userId, day);
  // 記録が読めないときは止めない(サーバーの不調でアプリが使えなくならないように。ログは呼び出し側で残す)
  if (!rec) return { ok: true, failOpen: true };
  if (rec.solved.has(index)) return { ok: false, reason: "solved" };
  if (rec.today >= daily) return { ok: false, reason: "limit" };
  if (!openFor(rec.solved, rec.today, total, daily).includes(index)) return { ok: false, reason: "order" };
  return { ok: true };
}

// 解決が確定する返事か。わざと間違いのある質問は、2段目(mistake)に解決したときだけ
export const isFinalSolve = (hasMistake: boolean, stage: "q" | "mistake") => !hasMistake || stage === "mistake";

// 忘れたころの報告(B)に答えてよいか:サーバーの記録で、そのトークが解決ずみのときだけ。
// 読むだけで、何も記録しない(1日3つの数・解決の記録は変わらない)。記録が読めないときは、ほかの守りと同じく止めない
export async function checkReport(store: Store, userId: string, index: number, day: string): Promise<Gate> {
  const rec = await store.load(userId, day);
  if (!rec) return { ok: true, failOpen: true };
  return rec.solved.has(index) ? { ok: true } : { ok: false, reason: "unsolved" };
}

// 解決を記録する。上限・解決ずみで記録できなかったら ok:false(同時に何本も送られたときの穴をふさぐ)
export async function recordSolved(store: Store, userId: string, index: number, day: string): Promise<Gate> {
  const r = await store.record(userId, index, day);
  if (r === "already") return { ok: false, reason: "solved" };
  if (r === "limit") return { ok: false, reason: "limit" };
  return r === "ok" ? { ok: true } : { ok: true, failOpen: true };
}

// 体験版のあとに初めてログインした人の引きつぎ:記録がまだ1件もない人だけ、体験版の範囲(先頭 trial 問)の解決を記録する。
// 範囲の外や、すでに記録がある人は何も記録しない
export async function adoptTrial(store: Store, userId: string, claimed: number[], day: string, trial: number, daily: number): Promise<number> {
  const rec = await store.load(userId, day);
  if (!rec || rec.solved.size > 0) return 0;
  let n = 0;
  for (const k of [...new Set(claimed)].filter((x) => Number.isInteger(x) && x >= 0 && x < trial).sort((a, b) => a - b)) {
    if ((await store.record(userId, k, day)) === "ok") n++;
    if (n >= daily) break;
  }
  return n;
}

// 朝のメールで知らせる質問:サーバーの記録で、まだ解決していない一番前の質問。
// 今日もう解決した人、全部解決した人には送らない(null)
export function nextForMail(solved: ReadonlySet<number>, today: number, total: number): number | null {
  if (today > 0) return null;
  for (let k = 0; k < total; k++) if (!solved.has(k)) return k;
  return null;
}
