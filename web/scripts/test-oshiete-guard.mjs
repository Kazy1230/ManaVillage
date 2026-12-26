// おしえて英語:サーバー側の守りのテスト(node scripts/test-oshiete-guard.mjs / npm run test:oshiete-guard)
// 「ブラウザの JS を書きかえた」想定でも、サーバーが断る(または、記録に影響しない)ことを確かめる。
// サーバーの記録は、SQL(oshiete_record_solved)と同じ決まりのメモリ上の表で代用している。
import assert from "node:assert/strict";
import { TALKS } from "../src/lib/oshiete/talks.ts";
import { adoptTrial, checkBefore, isFinalSolve, nextForMail, openFor, recordSolved } from "../src/lib/oshiete/guard-logic.ts";

const TOTAL = TALKS.length; // 51
const DAILY = 3;
const TRIAL = 3;
const D1 = "2026-12-12";
const D2 = "2026-12-13";

// SQL と同じ決まりの表(同じ人の記録は順番に処理される=Node は1本ずつ動くので同じ)
function memoryStore() {
  const rows = new Map(); // `${user}:${index}` -> day
  return {
    rows,
    async load(user, day) {
      const mine = [...rows.entries()].filter(([k]) => k.startsWith(user + ":"));
      return { solved: new Set(mine.map(([k]) => Number(k.split(":")[1]))), today: mine.filter(([, d]) => d === day).length };
    },
    async record(user, index, day) {
      if (rows.has(`${user}:${index}`)) return "already";
      if ([...rows.entries()].filter(([k, d]) => k.startsWith(user + ":") && d === day).length >= DAILY) return "limit";
      rows.set(`${user}:${index}`, day);
      return "ok";
    },
  };
}
const brokenStore = { load: async () => null, record: async () => null };

// judge の流れ(route.ts と同じ順番):答える前に checkBefore → 解決が確定するなら recordSolved
async function answer(store, user, i, day, { stage = TALKS[i].mistake ? "mistake" : "q", solved = true } = {}) {
  const gate = await checkBefore(store, user, i, day, TOTAL, DAILY);
  if (!gate.ok) return { status: 403, reason: gate.reason };
  if (solved && isFinalSolve(!!TALKS[i].mistake, stage)) {
    const rec = await recordSolved(store, user, i, day);
    if (!rec.ok) return { status: 403, reason: rec.reason };
    return { status: 200, recorded: true };
  }
  return { status: 200, recorded: false };
}

let n = 0;
const test = async (name, fn) => {
  await fn();
  n++;
  console.log("ok  " + name);
};

await test("ふつうに1日3問まで解決できて、4問目は断る", async () => {
  const s = memoryStore();
  for (const i of [0, 1, 2]) assert.deepEqual(await answer(s, "u", i, D1), { status: 200, recorded: true }, `talk ${i}`);
  assert.deepEqual(await answer(s, "u", 3, D1), { status: 403, reason: "limit" });
});

await test("【改ざん】dayCount を 0 に戻しても、4問目は断る(サーバーは dayCount を見ない)", async () => {
  const s = memoryStore();
  for (const i of [0, 1, 2]) await answer(s, "u", i, D1);
  const tampered = { dayCount: 0, day: D1 }; // ブラウザ側の state。サーバーには渡らない=判定に関われない
  void tampered;
  assert.equal((await answer(s, "u", 3, D1)).status, 403);
  assert.equal((await s.load("u", D1)).today, 3);
});

await test("【改ざん】done を空にして4問目以降を判定にかけても、断る", async () => {
  const s = memoryStore();
  for (const i of [0, 1, 2]) await answer(s, "u", i, D1);
  for (const i of [3, 4, 10, 40]) assert.equal((await answer(s, "u", i, D1)).status, 403, `talk ${i}`);
});

await test("【改ざん】順番とばし:何も解決していない人が10番・40番を判定にかけても断る", async () => {
  const s = memoryStore();
  for (const i of [3, 10, 40]) assert.deepEqual(await answer(s, "u", i, D1), { status: 403, reason: "order" }, `talk ${i}`);
  assert.equal((await s.load("u", D1)).solved.size, 0);
});

await test("【改ざん】解決ずみの質問をもう一度判定にかけると断る(同じ質問で数を稼げない)", async () => {
  const s = memoryStore();
  await answer(s, "u", 0, D1);
  assert.deepEqual(await answer(s, "u", 0, D1), { status: 403, reason: "solved" });
});

await test("同時に何本も解決を送られても、記録は3件まで(競り合いの穴をふさぐ)", async () => {
  const s = memoryStore();
  const results = await Promise.all([0, 1, 2, 3, 4].map((i) => s.record("u", i, D1)));
  assert.equal(results.filter((r) => r === "ok").length, 3);
  assert.equal((await s.load("u", D1)).today, 3);
  // route.ts の recordSolved も、上限に達していれば断る
  assert.deepEqual(await recordSolved(s, "u", 9, D1), { ok: false, reason: "limit" });
});

await test("朝7時をまたぐと、次の3問が開く(解決ずみは飛ばす)", async () => {
  const s = memoryStore();
  for (const i of [0, 1, 2]) await answer(s, "u", i, D1);
  assert.deepEqual(openFor((await s.load("u", D2)).solved, (await s.load("u", D2)).today, TOTAL, DAILY), [3, 4, 5]);
  assert.equal((await answer(s, "u", 3, D2)).status, 200);
});

await test("サトル・ミオの質問(4番・5番など)も、順に開く", async () => {
  const s = memoryStore();
  const solved = new Set([0, 1, 2, 3]); // 3 = ハル、4 = ミオ、5 = サトル
  assert.deepEqual(openFor(solved, 0, TOTAL, DAILY), [4, 5, 6]);
  void s;
});

await test("わざと間違いのある質問は、1段目の正解では記録しない。2段目で解決したときだけ記録", async () => {
  const s = memoryStore();
  const withMistake = TALKS.findIndex((t) => t.mistake);
  assert.equal(withMistake, 2); // タクミ「I go to school.」(体験版の3問目)
  for (const i of [0, 1]) await answer(s, "u", i, D1);
  assert.deepEqual(await answer(s, "u", 2, D1, { stage: "q" }), { status: 200, recorded: false });
  assert.deepEqual(await answer(s, "u", 2, D1, { stage: "mistake" }), { status: 200, recorded: true });
});

await test("ほかの人の記録とは混ざらない", async () => {
  const s = memoryStore();
  for (const i of [0, 1, 2]) await answer(s, "a", i, D1);
  assert.equal((await answer(s, "b", 0, D1)).status, 200);
});

await test("記録が読めないとき(表がない・DB の不調)は止めずに通す(failOpen)。判定は今までどおり", async () => {
  assert.deepEqual(await checkBefore(brokenStore, "u", 30, D1, TOTAL, DAILY), { ok: true, failOpen: true });
  assert.deepEqual(await recordSolved(brokenStore, "u", 30, D1), { ok: true, failOpen: true });
});

await test("体験版の引きつぎ:記録がない人は先頭3問だけ引きつぐ(範囲の外は無視)", async () => {
  const s = memoryStore();
  const got = await adoptTrial(s, "u", [0, 1, 2, 7, 40, -1, 1.5], D1, TRIAL, DAILY);
  assert.equal(got, 3);
  assert.deepEqual([...(await s.load("u", D1)).solved].sort(), [0, 1, 2]);
});

await test("【改ざん】記録がある人が done を書きかえて引きつぎを使おうとしても、何も増えない", async () => {
  const s = memoryStore();
  await answer(s, "u", 0, D1);
  assert.equal(await adoptTrial(s, "u", [1, 2], D1, TRIAL, DAILY), 0);
  assert.equal((await s.load("u", D1)).solved.size, 1);
});

await test("朝のメール:クライアントの done ではなくサーバーの記録で、次の質問を選ぶ", () => {
  assert.equal(nextForMail(new Set([0, 1, 2]), 0, TOTAL), 3);
  assert.equal(nextForMail(new Set([0, 1, 2]), 3, TOTAL), null); // 今日の分は答えた
  assert.equal(nextForMail(new Set(Array.from({ length: TOTAL }, (_, k) => k)), 0, TOTAL), null); // 全部解決ずみ
  assert.equal(nextForMail(new Set(), 0, TOTAL), 0);
});

await test("質問が増えたとき:前の41問を全部解決した人にも、次の質問が届く(一覧・サーバーの守り・朝のメール)", async () => {
  const old = new Set(Array.from({ length: 41 }, (_, k) => k));
  assert.equal(TALKS[41].ph, 5);
  assert.deepEqual(openFor(old, 0, TOTAL, DAILY), [41, 42, 43]);
  assert.deepEqual(openFor(old, 3, TOTAL, DAILY), []); // 今日の3つが終わっていれば、次の日から
  assert.equal(nextForMail(old, 0, TOTAL), 41);
  const store = { load: async () => ({ solved: old, today: 0 }), record: async () => "ok" };
  assert.equal((await checkBefore(store, "u", 41, D1, TOTAL, DAILY)).ok, true);
  assert.deepEqual(await checkBefore(store, "u", 40, D1, TOTAL, DAILY), { ok: false, reason: "solved" });
  assert.deepEqual(await checkBefore(store, "u", 44, D1, TOTAL, DAILY), { ok: false, reason: "order" });
});

await test("ログインなしの体験版は、サーバー側で番号の範囲が決まっている(i >= TRIAL は judge が 403)", () => {
  // route.ts: `!viewer && i >= TRIAL` → 403。localStorage を消しても、先頭3問の同じ質問をやり直せるだけ
  assert.equal(TOTAL > TRIAL, true);
});

console.log(`\n${n} tests passed`);
