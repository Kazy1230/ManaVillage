// おしえて英語:「刺さった反応」(A)と「忘れたころの報告」(B)のテスト(node scripts/test-oshiete-extra.mjs / npm run test:oshiete-extra)
import assert from "node:assert/strict";
import { TALKS } from "../src/lib/oshiete/talks.ts";
import { judgePrompt, keywordJudge, parseVerdict } from "../src/lib/oshiete/judge.ts";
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
await test("A: 判定の返事に quote があっても、判定の形は solved のまま。判定の決まりに『聞き返しだけは solved にしない』が残る", () => {
  assert.deepEqual(parseVerdict({ result: "solved", quote: "x" }, "q"), { result: "solved" });
  const p = judgePrompt(TALKS[0], "q", "答え", ["答え"]);
  assert.ok(p.includes("聞き返しているだけで"));
  assert.ok(p.includes('"quote"'));
  assert.ok(!p.includes("reply"));
});
await test("A: わざと間違いのあるトークの1段目の判定には、quote を求めない(2段目で出す)", () => {
  const withMistake = TALKS.findIndex((t) => t.mistake);
  assert.ok(withMistake >= 0);
  assert.ok(!judgePrompt(TALKS[withMistake], "q", "答え", ["答え"]).includes('"quote"'));
  assert.ok(judgePrompt(TALKS[withMistake], "mistake", "直し", ["答え", "直し"]).includes('"quote"'));
});

// (B のテストは下に続く)
console.log(`\n${n} tests passed`);
