// おしえて英語:「刺さった反応」(A)と「忘れたころの報告」(B)のテスト(node scripts/test-oshiete-extra.mjs / npm run test:oshiete-extra)
import assert from "node:assert/strict";
import { PEOPLE, TALKS } from "../src/lib/oshiete/talks.ts";
import { judgeLog, judgePrompt, keywordJudge, parseVerdict, pickFollowup, reportTalk } from "../src/lib/oshiete/judge.ts";
import { REPORTS, REPORT_CHANCE, emptyReports, normalizeReports, rollReport } from "../src/lib/oshiete/reports.ts";
import { checkReport } from "../src/lib/oshiete/guard-logic.ts";
import { QUOTE_THANKS, checkQuote, quoteThanks } from "../src/lib/oshiete/quote-thanks.ts";

let n = 0;
const test = async (name, fn) => {
  await fn();
  n++;
  console.log("ok  " + name);
};

// ---------- A:引用つきのお礼 ----------
const TEACHER = ["英語は、主語のあとに動詞が来る順番です。日本語は動詞が最後ですね。", "like music が正しい並びです"];

await test("A: 先生が実際に送った言葉の抜き出しなら、そのまま使える", () => {
  assert.equal(checkQuote("動詞が来る順番です", TEACHER), "動詞が来る順番です");
  assert.equal(checkQuote("  like music が正しい  ", TEACHER), "like music が正しい");
});
await test("A: 先生が言っていない言葉は、使えない(固定のお礼になる)", () => {
  assert.equal(checkQuote("動詞は2番目に置きます", TEACHER), undefined);
  // 先生の2つのメッセージをまたいだ言葉も使えない(1つのメッセージに入っていること)
  assert.equal(checkQuote("日本語は動詞が最後ですね。like music", TEACHER), undefined);
});
await test("A: 短すぎ・長すぎ・空・文字でないものは使えない(4〜30字)", () => {
  assert.equal(checkQuote("動詞が", TEACHER), undefined); // 3字
  assert.equal(checkQuote("動詞が来る", TEACHER), "動詞が来る"); // 5字
  assert.equal(checkQuote("", TEACHER), undefined);
  assert.equal(checkQuote("   ", TEACHER), undefined);
  assert.equal(checkQuote(undefined, TEACHER), undefined);
  assert.equal(checkQuote(123, TEACHER), undefined);
  const long = "あ".repeat(31);
  assert.equal(checkQuote(long, [long]), undefined);
  const ok30 = "あ".repeat(30);
  assert.equal(checkQuote(ok30, [ok30]), ok30);
});
await test("A: 改行・「」『』が入っているものは使えない", () => {
  assert.equal(checkQuote("英語は、主語のあと\nに動詞", ["英語は、主語のあと\nに動詞が来る"]), undefined);
  assert.equal(checkQuote("「動詞が来る」順番", ["「動詞が来る」順番です"]), undefined);
  assert.equal(checkQuote("『動詞が来る』順番", ["『動詞が来る』順番です"]), undefined);
  assert.equal(checkQuote("動詞が来る順番」です", ["動詞が来る順番」です"]), undefined);
});
await test("A: 最後の「。」「、」だけは落として使う(「」の直後に句読点が重ならない)。途中の句読点は残す", () => {
  assert.equal(checkQuote("日本語は動詞が最後ですね。", ["英語は、主語のあとに動詞が来る順番です。日本語は動詞が最後ですね。"]), "日本語は動詞が最後ですね");
  assert.equal(checkQuote("主語のあとに動詞が来る順番です。", TEACHER), "主語のあとに動詞が来る順番です");
  assert.equal(checkQuote("英語は、主語のあとに動詞が来る順番です、。", TEACHER), "英語は、主語のあとに動詞が来る順番です");
  assert.equal(checkQuote("英語は、主語のあと", TEACHER), "英語は、主語のあと"); // 途中の「、」は残す
  // 落としたあとで4字に足りなければ使えない。先生の言葉にないものは、句読点を落としても使えない
  assert.equal(checkQuote("動詞が。", TEACHER), undefined);
  assert.equal(checkQuote("動詞は2番目です。", TEACHER), undefined);
  assert.equal(quoteThanks("riko", checkQuote("動詞が来る順番です。", TEACHER), 0), "「動詞が来る順番です」って聞いたら一発でわかった！先生神じゃん");
});
await test("A: 判定の頼み方に、意味が切れない抜き出し方と、一字一句そのままの決まりがある", () => {
  const p = judgePrompt(TALKS[0], "q", [{ me: true, text: "答え" }]);
  for (const w of ["一字一句そのまま", "単語の途中で切らない", "最後の句読点は入れない"]) assert.ok(p.includes(w), w);
});
await test("A: 5人×3種類の型がそろっていて、{q} に引用が入る", () => {
  assert.deepEqual(Object.keys(QUOTE_THANKS).sort(), ["haru", "mio", "riko", "satoru", "takumi"]);
  for (const [who, types] of Object.entries(QUOTE_THANKS)) {
    assert.equal(types.length, 3, who);
    for (let k = 0; k < 3; k++) {
      const line = quoteThanks(who, "動詞が来る順番", k / 3);
      assert.ok(line.includes("「動詞が来る順番」") || line.includes("動詞が来る順番"), line);
      assert.ok(!line.includes("{q}"));
    }
  }
  assert.equal(quoteThanks("haru", "動詞が来る順番", 0), "「動詞が来る順番」って、それだ！！わかった！ぼく天才になったかも！");
  assert.equal(quoteThanks("mio", "動詞が来る順番", 0.99), "先生の「動詞が来る順番」忘れないようにするね。ありがとう。");
});
await test("A: 引用が使えないとき・知らない生徒のときは null(固定のお礼を使う)", () => {
  assert.equal(quoteThanks("haru", "短い", 0), null);
  assert.equal(quoteThanks("haru", "「かぎ」を含む引用です", 0), null);
  assert.equal(quoteThanks("nobody", "動詞が来る順番", 0), null);
});
await test("A: 簡易判定(AIなし)は、引用を返さない", () => {
  for (let i = 0; i < TALKS.length; i++) for (const st of ["q", "mistake"]) {
    if (st === "mistake" && !TALKS[i].mistake) continue;
    assert.equal("quote" in keywordJudge(TALKS[i], st, "どんな答えでも、これは長い文章です"), false);
  }
});
// ---------- 判定(会話ぜんぶを読ませ、合否はプログラムで決める) ----------
const SAID = ["like は2番目だよ。", "I like music. が正しい！"];
const V = (r, stage = "q") => parseVerdict({ part: "like は2番目", ...r }, stage, SAID);
await test("判定: 正しくて、意味・英文・説明のどれかがあれば解決。大まかでもよい", () => {
  for (const truth of ["正しい", "大まかだが合っている"]) for (const has of ["意味", "英文", "説明"]) {
    assert.deepEqual(V({ truth, has, next: "f1", quote: "x", why: "y" }), { result: "solved" });
  }
});
await test("判定: 用語だけなら追い質問、まちがい・なしなら n。形が違えば null", () => {
  assert.deepEqual(V({ truth: "正しい", has: "用語だけ", next: "f2" }), { result: "followup", id: "f2" });
  assert.deepEqual(V({ truth: "正しい", has: "用語だけ", next: "n" }), { result: "followup", id: "f1" });
  assert.deepEqual(V({ truth: "まちがい", has: "説明", next: "f1" }), { result: "followup", id: "n" });
  assert.deepEqual(V({ truth: "正しい", has: "なし", next: "f1" }), { result: "followup", id: "n" });
  for (const bad of [null, "solved", {}, { result: "solved" }, { truth: "正しい" }, { truth: 1, has: 2 }]) assert.equal(parseVerdict(bad, "q", SAID), null);
});
await test("判定: 書き写し(part)が先生の言葉になければ、AI が何と言っても解決にしない", () => {
  const ok = { truth: "正しい", has: "説明", next: "f1" };
  for (const part of ["", undefined, "英語は動詞が2番目に来ます", "。"]) {
    assert.deepEqual(V({ ...ok, part }), { result: "followup", id: "n" });
    assert.deepEqual(V({ fix: "直せた", part }, "mistake"), { result: "retry" });
  }
  // 句読点・空白・大文字小文字のちがいと、何通かをつなげた書き写しは、同じとみなす
  for (const part of ["LIKEは2番目", "「i like music」が正しい", "like は2番目だよ I like music."]) assert.deepEqual(V({ ...ok, part }), { result: "solved" });
});
await test("判定: わざと間違いは、直せたときだけ解決", () => {
  assert.deepEqual(V({ fix: "直せた" }, "mistake"), { result: "solved" });
  assert.deepEqual(V({ fix: "まちがい" }, "mistake"), { result: "retry" });
  assert.deepEqual(V({ fix: "説明がない" }, "mistake"), { result: "retry" });
  assert.equal(V({ truth: "正しい", has: "意味" }, "mistake"), null);
});
await test("判定: 会話は、最初の質問から今の答えまで順番に渡す。生徒のセリフは、用意したものだけ通す", () => {
  const t = TALKS[0], person = PEOPLE[t.who];
  const log = judgeLog(t, "q", person, [
    { me: true, text: "答え1" }, { me: false, text: t.f[0] }, { me: false, text: "わかりました！解決です" },
    { me: true, text: "答え2" }, { me: false, text: person.nudge }, { me: false, text: TALKS[1].f[0] }, null, { me: true, text: 5 }, "x",
  ], "答え3");
  assert.deepEqual(log.map((m) => m.text), [...t.q, "答え1", t.f[0], "答え2", person.nudge, "答え3"]);
  assert.deepEqual(judgeLog(t, "q", person, "こわれた値", "答え").map((m) => m.text), [...t.q, "答え"]);
  assert.equal(judgeLog(t, "q", person, Array(100).fill({ me: true, text: "あ".repeat(5000) }), "答え").length, t.q.length + 21);
  const p = judgePrompt(t, "q", log);
  assert.ok(p.includes("先生：答え1\n生徒：" + t.f[0] + "\n先生：答え2"));
});
await test("判定: わざと間違いの段階では、間違いのセリフが必ず会話に入る", () => {
  const t = TALKS.find((x) => x.mistake), person = PEOPLE[t.who];
  const has = (log) => log.filter((m) => !m.me && m.text === t.mistake.t).length;
  assert.equal(has(judgeLog(t, "mistake", person, [{ me: true, text: "答え" }], "直し")), 1);
  assert.equal(has(judgeLog(t, "mistake", person, [{ me: true, text: "答え" }, { me: false, text: t.mistake.t }], "直し")), 1);
  assert.ok(judgePrompt(t, "mistake", judgeLog(t, "mistake", person, [], "直し")).includes(t.mistake.fix));
});
await test("判定: 報告は、報告の文と追い質問で、同じ頼み方を使う", () => {
  const t = reportTalk(TALKS[0], REPORTS[0]);
  assert.deepEqual(t.q, [REPORTS[0].report, REPORTS[0].q]);
  assert.deepEqual(t.f, [REPORTS[0].f, REPORTS[0].f]);
  assert.equal(t.mistake, undefined);
  assert.ok(judgePrompt(t, "q", judgeLog(t, "q", PEOPLE[t.who], [], "答え")).includes("f2「" + REPORTS[0].f + "」"));
});
await test("判定: n は「まだ分からない」。続けて2回は言わず、残っている追い質問を出す", () => {
  const N = "まだ", nudged = [{ me: false, text: N }, { me: true, text: "答え" }];
  assert.equal(pickFollowup("n", [], [{ me: true, text: "答え" }], N), -1);
  assert.equal(pickFollowup("n", [], nudged, N), 0);
  assert.equal(pickFollowup("n", [0], nudged, N), 1);
  assert.equal(pickFollowup("n", [0, 1], nudged, N), -1);
  assert.equal(pickFollowup("n", [], [...nudged, { me: false, text: "追い質問" }], N), -1);
  assert.equal(pickFollowup("f2", [], [], N), 1);
  assert.equal(pickFollowup("f2", [1], [], N), 0);
  assert.equal(pickFollowup("f1", [0, 1], [], N), -1);
});

// ---------- B:忘れたころの報告 ----------
const DAY_MS = 86400000;
const NOW = Date.parse("2026-12-23T00:00:00Z");
const TODAY = "2026-12-23";
const days = (d) => new Date(Date.parse(TODAY + "T00:00:00Z") - d * DAY_MS).toISOString().slice(0, 10);
const ago = (d) => NOW - d * DAY_MS;
const always = () => 0; // 1/2 の抽せんに必ず当たる
const never = () => 0.99; // 1/2 の抽せんに必ず外れる

await test("B: セリフは、フェーズ1の10本(0〜9番)。報告・質問・要点・追い質問・言葉がそろい、トークの番号と合う", () => {
  assert.deepEqual(Object.keys(REPORTS).map(Number), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const [k, r] of Object.entries(REPORTS)) {
    assert.ok(TALKS[k], k);
    for (const f of ["report", "q", "key", "f"]) assert.ok(r[f] && r[f].length > 3, `${k}.${f}`);
    assert.ok(r.kw.length >= 2, k);
  }
  assert.equal(REPORTS[0].report, "先生！英作文で I like music. って書いたら、花丸もらった！ぼくの時代きた！");
  assert.equal(REPORTS[2].report.startsWith("ご報告です。"), true);
});
await test("B: 解決から2日たっていないトークは、出ない。2日たてば出る(ちょうど2日も出る)", () => {
  const r = rollReport(emptyReports(), { 0: true }, { 0: ago(1.9) }, TODAY, NOW, always);
  assert.equal(r.open, undefined);
  assert.equal(r.checked, TODAY);
  assert.equal(rollReport(emptyReports(), { 0: true }, { 0: ago(2) }, TODAY, NOW, always).open, 0);
});
await test("B: 開いている報告が1件あるときは、次を出さない(答えるまで残る)", () => {
  const open = { ...emptyReports(), open: 3, last: days(5), time: "10:00" };
  const r = rollReport(open, { 0: true, 1: true, 3: true }, { 0: ago(9), 1: ago(9), 3: ago(9) }, TODAY, NOW, always);
  assert.equal(r.open, 3);
  assert.equal(r.last, days(5)); // 新しく出していない
});
await test("B: 前の報告から3日あいたら、運が悪くても必ず出る。2日なら運しだい(1/2)", () => {
  const done = { 0: true, 1: true };
  const at = { 0: ago(9), 1: ago(9) };
  assert.notEqual(rollReport({ ...emptyReports(), last: days(3) }, done, at, TODAY, NOW, never).open, undefined);
  assert.notEqual(rollReport({ ...emptyReports(), last: days(10) }, done, at, TODAY, NOW, never).open, undefined);
  assert.equal(rollReport({ ...emptyReports(), last: days(2) }, done, at, TODAY, NOW, never).open, undefined);
  assert.notEqual(rollReport({ ...emptyReports(), last: days(2) }, done, at, TODAY, NOW, always).open, undefined);
  assert.equal(REPORT_CHANCE, 0.5);
});
await test("B: 1日に1回だけ引く(同じ日に開き直しても、引き直さない)", () => {
  const done = { 0: true };
  const at = { 0: ago(9) };
  const first = rollReport(emptyReports(), done, at, TODAY, NOW, never); // 外れ
  assert.equal(first.open, undefined);
  assert.equal(rollReport(first, done, at, TODAY, NOW, always), first); // 同じ日は何も起きない
  assert.equal(rollReport(first, done, at, "2026-12-24", NOW + DAY_MS, always).open, 0); // 次の日は引く
});
await test("B: 同じトークの報告は1回だけ(答え終わったものは出ない)。ほかに候補がなければ出ない", () => {
  const rep = { ...emptyReports(), done: [0] };
  assert.equal(rollReport(rep, { 0: true }, { 0: ago(9) }, TODAY, NOW, always).open, undefined);
  assert.equal(rollReport(rep, { 0: true, 1: true }, { 0: ago(9), 1: ago(9) }, TODAY, NOW, always).open, 1);
});
await test("B: 解決していないトーク・報告のセリフがないトーク(10番〜)は出ない", () => {
  assert.equal(rollReport(emptyReports(), { 0: false }, {}, TODAY, NOW, always).open, undefined);
  assert.equal(rollReport(emptyReports(), { 10: true, 40: true }, { 10: ago(9), 40: ago(9) }, TODAY, NOW, always).open, undefined);
});
await test("B: 前から解決ずみの人(solvedAt がない)にも出る", () => {
  assert.equal(rollReport(emptyReports(), { 4: true }, {}, TODAY, NOW, always).open, 4);
});
await test("B: 全部解決した人・今日の3つが終わった人にも出る(出るかどうかは、1日の数や全部の解決に関係しない)", () => {
  const all = Object.fromEntries(TALKS.map((_, k) => [k, true]));
  const r = rollReport(emptyReports(), all, {}, TODAY, NOW, always);
  assert.ok(r.open !== undefined && r.open >= 0 && r.open <= 9);
});
await test("B: 候補が複数あるときは、乱数で1件だけ選ぶ", () => {
  const all = Object.fromEntries(Array.from({ length: 10 }, (_, k) => [k, true]));
  const pick = (x) => {
    let n = 0;
    return rollReport(emptyReports(), all, {}, TODAY, NOW, () => (n++ === 0 ? 0 : x)).open;
  };
  assert.equal(pick(0), 0);
  assert.equal(pick(0.55), 5);
  assert.equal(pick(0.999), 9);
});
await test("B: 古い保存(rep がない)・こわれた保存を読んでも、こわれない", () => {
  assert.deepEqual(normalizeReports(undefined), emptyReports());
  assert.deepEqual(normalizeReports(null), emptyReports());
  assert.deepEqual(normalizeReports("x"), emptyReports());
  assert.deepEqual(normalizeReports([]), emptyReports());
  const bad = normalizeReports({ open: 99, done: [1, "a", 1, 77, 2.5], last: "昨日", checked: 5, conv: [1, { me: "yes" }, { me: true, text: "ok", time: "9:00" }], asked: "yes" });
  assert.deepEqual(bad, { done: [1], conv: [], asked: false });
  const good = normalizeReports({ open: 2, done: [0], last: "2026-12-20", checked: "2026-12-23", time: "10:05", conv: [{ me: true, text: "to でつなぐ", time: "10:06" }], asked: true });
  assert.equal(good.open, 2);
  assert.equal(good.conv.length, 1);
  assert.equal(good.asked, true);
});
await test("B: お礼まで終わった報告(fin)や、答え終わったトークが open のままの保存は、閉じたものとして読む", () => {
  const a = normalizeReports({ open: 2, fin: true, done: [2], conv: [{ me: true, text: "x", time: "1:00" }], asked: true });
  assert.equal(a.open, undefined);
  assert.deepEqual(a.conv, []);
  assert.deepEqual(a.done, [2]);
  assert.equal(normalizeReports({ open: 2, done: [2] }).open, undefined);
});

// 報告の判定(判定 API の report:true)は、サーバーの記録で解決ずみのトークだけ受け、記録は変えない
function memoryStore(solvedIdx) {
  const rows = new Map(solvedIdx.map((i) => [`u:${i}`, "2026-12-20"]));
  const calls = [];
  return {
    rows,
    calls,
    async load(user, day) {
      calls.push("load");
      const mine = [...rows.entries()].filter(([k]) => k.startsWith(user + ":"));
      return { solved: new Set(mine.map(([k]) => Number(k.split(":")[1]))), today: mine.filter(([, d]) => d === day).length };
    },
    async record() {
      calls.push("record");
      return "ok";
    },
  };
}
await test("B: 報告の判定は、サーバーの記録で解決ずみのトークだけ受ける。解決していないトークは断る", async () => {
  const s = memoryStore([0, 1]);
  assert.deepEqual(await checkReport(s, "u", 0, TODAY), { ok: true });
  assert.deepEqual(await checkReport(s, "u", 5, TODAY), { ok: false, reason: "unsolved" });
  // 別の人の記録では受けない
  assert.deepEqual(await checkReport(s, "other", 0, TODAY), { ok: false, reason: "unsolved" });
});
await test("B: 報告の判定は、解決の記録も、1日の数も変えない(読むだけ)", async () => {
  const s = memoryStore([0, 1]);
  const before = JSON.stringify([...s.rows]);
  for (let n = 0; n < 5; n++) await checkReport(s, "u", 0, TODAY);
  assert.equal(JSON.stringify([...s.rows]), before);
  assert.equal(s.calls.includes("record"), false);
  assert.equal((await s.load("u", TODAY)).today, 0);
});
await test("B: 記録が読めないとき(表がまだない)は、ほかの守りと同じく止めない", async () => {
  assert.deepEqual(await checkReport({ load: async () => null, record: async () => null }, "u", 0, TODAY), { ok: true, failOpen: true });
});

console.log(`\n${n} tests passed`);
