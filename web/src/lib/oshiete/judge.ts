// 判定のしくみ(サーバーとブラウザの両方で使う)。
// AI(DeepSeek)に渡す文は、テストプレイ版と同じ。AI が使えないときの言葉の簡易判定は、Artifact 版と同じ
import type { Stage } from "@/lib/oshiete/state";
import type { Report } from "@/lib/oshiete/reports";
import type { Talk } from "@/lib/oshiete/talks";

// followup の id:f1・f2 は用意した追い質問、n は「まだ分からない」(PEOPLE の nudge)
export type Verdict = { result: "solved" } | { result: "followup"; id: "f1" | "f2" | "n" } | { result: "retry" };
// quote:解決が確定したときの、先生の言葉からの抜き出し(サーバーで確かめたものだけ。なければお礼は固定の文)
export type JudgeResponse = Verdict & { note?: string; quote?: string };
// 会話の1つのセリフ(me は先生)
export type Line = { me: boolean; text: string };

// ---------- AI の判定 ----------
// 文と合否の決め方の正本:おしえて英語課\企画チーム\tools\testplay\judge_prompt.js(judgePromptV2・judgeResultV2)。文を直すときは、両方を同じにする。
// 考え方:用意した答えとの答え合わせではなく、会話を読んで「英語として正しいか」「聞いたことの答えになっているか」を考えさせる。
// 生徒のセリフは AI に書かせない。AI は、用意したセリフのどれを出すかを選ぶだけ

// 忘れたころの報告(B)を、ふつうの質問と同じ形にする(追い質問は1つなので、f1・f2 の両方に入れる)
export function reportTalk(t: Talk, r: Report): Talk {
  return { ...t, q: [r.report, r.q], key: [r.key], kw: r.kw, f: [r.f, r.f], mistake: undefined };
}

const MAX_LOG = 20;
const MAX_LINE = 1000;

// AI に渡す会話(最初の質問から、今届いた先生の言葉まで)を作る。
// sent はブラウザから来た会話なので、生徒のセリフは、このトークで言うと決まっているものだけを通す
export function judgeLog(t: Talk, stage: Stage, person: { nudge: string; retry: string[] }, sent: unknown, text: string): Line[] {
  const miss = stage === "mistake" ? t.mistake?.t : undefined;
  const known = new Set([...t.f, person.nudge, ...(miss ? [miss, ...person.retry] : [])]);
  const lines = (Array.isArray(sent) ? sent : [])
    .filter((m): m is Line => !!m && typeof m === "object" && typeof m.text === "string" && (m.me === true || known.has(m.text)))
    .slice(-MAX_LOG)
    .map((m) => ({ me: m.me === true, text: m.text.slice(0, MAX_LINE) }));
  // わざと間違いのセリフは、直せたかを見るのに必ず要る
  if (miss && !lines.some((m) => !m.me && m.text === miss)) lines.push({ me: false, text: miss });
  return [...t.q.map((q) => ({ me: false, text: q })), ...lines, { me: true, text }];
}

export function judgePrompt(t: Talk, stage: Stage, lines: Line[]): string {
  const miss = stage === "mistake" ? t.mistake : undefined;
  const log = lines.map((m) => (m.me ? "先生：" : "生徒：") + m.text).join("\n");
  const mine = lines.filter((m) => m.me).map((m, n, all) => n + 1 + ". 「" + m.text + "」" + (n === all.length - 1 ? "（今届いた言葉）" : "")).join("\n");
  const head = 'あなたは、英文法にくわしい、経験の長い英語の先生です。学習アプリで、ユーザーが「先生」役になって、初心者の生徒にチャットで英語を教えています。\n' +
    'ユーザーも英語を勉強中の人です。チャットなので、短い言葉・話し言葉・省略・打ちまちがいがあります。言葉の形ではなく、言いたいことを読み取ってください。\n\n' +
    '# ここまでの会話（いちばん下が、今届いた先生の言葉）\n' + log + '\n\n';
  const quote = '- quote：正しいことを言えているときだけ入れる。生徒の疑問を解く決め手になった部分を、先生の1つのメッセージの中から一字一句そのまま抜き出す（4〜30字。言い換えない。改行や「」は含めない。文や単語の途中で切らない。最後の句読点は入れない）\n';
  if (miss) return head +
    '# 今届いた先生の言葉（これで全部。ここにないことは、先生は言っていない）\n「' + lines[lines.length - 1].text + '」\n\n' +
    '生徒の最後のセリフには、わざと入れたまちがいがあります。先生がそれを直せたかを考えてください。\n参考：正しい直し方は「' + miss.fix + '」\n\n' +
    '# 考える順番\n' +
    '1. part：今届いた先生の言葉の中から、直し方を言っている部分を、一字一句そのまま書き写す。言葉を足さない・参考から写さない。なければ空の "" にする\n' +
    '2. fix：part に書いてあることだけで決める。正しい形、またはどこを直すかが伝われば「直せた」。直すところだけの一言でもよい。理由はなくてよい。まちがいを認めた・別のまちがいを教えたなら「まちがい」。「ちがうよ」だけで何を直すか分からないときや、part が空なら「説明がない」\n' +
    '3. why：「直せた」でないときだけ、その理由を先生に向けて40字以内で書く\n' + quote + '\n' +
    'JSONだけで答える：{"part":"…","fix":"直せた か まちがい か 説明がない","why":"…","quote":"…"}';
  return head +
    '# この質問の解説（正しいかどうかを確かめるための資料。生徒は見ていない。先生が自分の言葉で言っていないことは、生徒にまだ伝わっていない）\n' + t.hint + '\n\n' +
    '# 先生が書いた言葉（これで全部。ここにないことは、先生は言っていない）\n' + mine + '\n\n' +
    '# 考える順番\n' +
    '1. part：「先生が書いた言葉」の中から、生徒の疑問（最初の質問か、あとの追い質問）の答えになりそうな部分を、一字一句そのまま書き写す。言葉を足さない・直さない。解説から写さない。答えになりそうな部分がなければ、空の "" にする（例：「どう思う？」「いい質問だね」だけなら ""）\n' +
    '2. has：part に入っているものを、上から順に見て、最初に当てはまるものを1つ選ぶ。part に書いてあることだけで決める。十分かどうかは考えない\n' +
    '   - 「なし」：part が空。または、聞き返し・はげまし・「そういう決まり」「覚えて」「日本語とちがう」「大事だよ」だけ、関係のない話\n' +
    '   - 「用語だけ」：文法用語や種類の名前、「2つある」「用法がある」のような前置きだけで、その中身（どんな意味か・どう使うか）が part に書かれていない。例：「受け身には2種類あるよ」「これは関係代名詞だよ」\n' +
    '   - 「意味」：文や単語の意味・訳・だいたいの感じ（「〜ってこと」「〜みたいな感じ」「〜の意味もある」）\n' +
    '   - 「英文」：正しい英文・正しい形・語順・直し方\n' +
    '   - 「説明」：どんなときに使うか、なぜそうなるか、何がちがうか、どう覚えるか、の中身。「どちらでもよい」「全部はいらない」のような、質問へのはっきりした返事も入る\n' +
    '3. truth：part は英語の説明として正しいか。あなたの知識で判断する。「正しい」「大まかだが合っている」「まちがい」のどれか。説明が足りないだけなら「まちがい」にはしない\n' +
    '   - 初心者向けの大まかな言い方、例外を省いた言い方、用語の小さなずれは「大まかだが合っている」\n' +
    '   - 生徒のまちがった読み方や英文を認めているときは「まちがい」。単語の意味としてはあっても、生徒が聞いた文ではその意味にならないなら「まちがい」\n' +
    '   - 逆のこと（つけない→つける、要る→要らない）を書いていたら、打ちまちがいと考えずに「まちがい」\n' +
    '4. next：もし生徒がまだ分かっていないとしたら、次に言うと会話として自然なものを選ぶ\n' +
    '   - f1「' + t.f[0] + '」\n   - f2「' + t.f[1] + '」\n   - n「まだ分からない。もう一回教えて」という意味のセリフ\n' +
    '   - 先生の言葉がまちがい・「なし」のときは n。「用語だけ」のときは、先生の今の言葉を受けて聞き返す形になる f1 か f2。もう出た追い質問は選ばない\n' +
    '5. why：truth が「まちがい」か、has が「用語だけ」「なし」のときだけ、どこがちがうか・何を言えば伝わるかを、先生に向けて40字以内で具体的に書く\n' + quote + '\n' +
    'JSONだけで答える：{"part":"…","has":"なし か 用語だけ か 意味 か 英文 か 説明","truth":"…","next":"f1 か f2 か n","why":"…","quote":"…"}';
}

// 書き写しを比べるときは、空白・句読点・かぎかっこ・大文字小文字のちがいを見ない
const flat = (s: unknown) => String(s || "").replace(/[\s。、．，.,!！?？「」『』"'’‘“”]/g, "").toLowerCase();

// 合否はプログラムで決める(AI に決めさせると、合っていても「説明が足りない」と落とすため)。形が違えば null。
// teacherLines は先生が書いた言葉。part(書き写し)がその中になければ、AI が解説から足したものなので、解決にしない。
// AI の返事の why(不正解の理由)は、画面に出さないので使わない
export function parseVerdict(v: unknown, stage: Stage, teacherLines: readonly string[]): Verdict | null {
  if (!v || typeof v !== "object") return null;
  const r = v as { part?: unknown; fix?: unknown; truth?: unknown; has?: unknown; next?: unknown };
  const part = flat(r.part);
  const real = !!part && flat(teacherLines.join("")).includes(part); // 何通かをつなげて書き写すこともある
  if (stage === "mistake") return /直せた|まちがい|説明がない/.test(String(r.fix)) ? { result: r.fix === "直せた" && real ? "solved" : "retry" } : null;
  if (!/正しい|合っている|まちがい/.test(String(r.truth)) || !/意味|英文|説明|用語だけ|なし/.test(String(r.has))) return null;
  if (r.truth === "まちがい" || r.has === "なし" || !real) return { result: "followup", id: "n" };
  // 合っているが、用語の名前だけ:生徒は追い質問で聞き返す
  if (r.has === "用語だけ") return { result: "followup", id: r.next === "f2" ? "f2" : "f1" };
  return { result: "solved" };
}

// まだ解決していないときの、生徒のセリフ。0・1 は追い質問の番号、-1 は「まだ分からない」(nudge)。
// 同じ追い質問は2回出さない。nudge は、続けて2回は言わない(追い質問が残っているとき)
export function pickFollowup(id: "f1" | "f2" | "n", used: readonly number[], conv: readonly Line[], nudge: string): number {
  if (id === "n" && conv.filter((m) => !m.me).at(-1)?.text !== nudge) return -1;
  const want = id === "f2" ? 1 : 0;
  return !used.includes(want) ? want : !used.includes(1 - want) ? 1 - want : -1;
}

// ---------- 言葉の簡易判定(AI が使えないとき) ----------

export function keywordJudge(t: Talk, stage: Stage, text: string): Verdict {
  const low = text.toLowerCase().replace(/[’‘]/g, "'");
  const mistake = stage === "mistake" && t.mistake ? t.mistake : null;
  const kws = mistake ? mistake.kw : t.kw;
  // 質問文(わざと間違いの文)にもともと入っている言葉では、○にしない
  const src = (mistake ? mistake.t : t.q.join(" ")).toLowerCase();
  const ok = text.length >= 6 && kws.some((w) => {
    const lw = w.toLowerCase();
    return src.indexOf(lw) < 0 && kwHit(low, lw);
  });
  if (stage === "mistake") return { result: ok ? "solved" : "retry" };
  return ok ? { result: "solved" } : { result: "followup", id: "f1" };
}

// 言葉が答えに入っているか。英語は単語ごとに比べる(in が reaching に当たらないように)。
// すぐ後ろが打ち消し(じゃない・でもいい など)のときは数えない
const NEG = /^\s*[」』"']?\s*(?:は|が|を|で|って|も)?\s*(?:じゃな|ではな|でもい|でも大丈夫|でもよ|でも合|でもok|でもＯＫ|は違|はちが|は間違|とは限らな|わけじゃな|わけではな)/i;
function kwHit(low: string, w: string) {
  const ascii = /^[a-z0-9' ]+$/.test(w);
  let from = 0;
  let at: number;
  while ((at = low.indexOf(w, from)) >= 0) {
    from = at + 1;
    if (ascii && (/[a-z0-9']/.test(low.charAt(at - 1) || " ") || /[a-z0-9']/.test(low.charAt(at + w.length) || " "))) continue;
    if (NEG.test(low.slice(at + w.length, at + w.length + 16))) continue;
    return true;
  }
  return false;
}
