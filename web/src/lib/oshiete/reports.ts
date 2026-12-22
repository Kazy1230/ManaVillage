// 「忘れたころの報告」(B):解決してしばらくたったトークについて、生徒が「あのあとこうだった」と報告に来て、もう一度ひとこと聞いてくる。
// セリフはトークの番号で持つ(talks.ts とは別のファイル。フェーズを足しても、ぶつからない)。
// 外のものを import しない(node で直接テストできるように)。テスト:web/scripts/test-oshiete-extra.mjs
// セリフの正本:おしえて英語課\企画チーム\企画\刺さった反応と報告_案1.md(Kaz の確認まち。フェーズ2〜5の41本は、まだない)
// ここの番号は talks.ts の TALKS の番号と同じ。TALKS の並びを変えるときは、state.ts の読み替えで rep の番号も直す

export type Report = {
  report: string; // ひとことめ(報告)
  q: string; // ふたことめ(質問)
  key: string; // 解決の要点(判定に使う)
  f: string; // 追い質問(1つ)
  kw: string[]; // AI が使えないときの簡易判定の言葉
};

export const REPORTS: Record<number, Report> = {
  0: {
    report: "先生！英作文で I like music. って書いたら、花丸もらった！ぼくの時代きた！",
    q: "で、友だちに教えようとしたら止まっちゃった…。英語って、どの順番で並べるんだっけ！？",
    key: "英語は「主語→動詞→何を」の順（動詞は2番目、日本語のように最後ではない）",
    f: "えっと、like と music、どっちが先だっけ？",
    kw: ["主語→動詞", "動詞が2番目", "動詞は2番目", "二番目", "動詞が先", "動詞を先", "like が先", "likeが先"],
  },
  1: {
    report: "先生聞いて！長文に stayed calm が出てきて、私だけ訳せたんだけど！",
    q: "でも友だちに「stay って泊まるじゃないの？」って聞かれて固まった。なんでだっけ？",
    key: "stay の後ろに様子が来ると「〜のままでいる」という意味になる（場所が来ると「泊まる」）",
    f: "calm って、彼女がどんな様子かってことだよね？それが後ろに来ると、stay はどうなるの？",
    kw: ["のまま", "ままでいる", "ままだった", "状態が続", "様子が来"],
  },
  2: {
    report: "ご報告です。小テストの I go to school. は、もちろん正解でした。この僕ですから。",
    q: "ただ、なぜ to が要るのかと聞かれまして…。確認のために、もう一度お願いできますか？",
    key: "go は後ろに名詞を直接置けないので、to でつなぐ",
    f: "では、go のすぐ後ろに school を置くと、何がいけないのでしょう？",
    kw: ["直接", "つなぐ", "つなげ", "つない", "前置詞", "自動詞", "置けない"],
  },
  3: {
    report: "先生！おばあちゃんのプレゼントのこと、英語で言えた！She bought me a present. って！",
    q: "言えたけど、me と a present って、なんでこの順番なんだっけ？",
    key: "名詞が2つ並ぶときは「人に→物を」の順",
    f: "me は「だれに」で、a present は「何を」だよね？どっちが先って決まりなの！？",
    kw: ["人→物", "人→もの", "人が先", "人を先", "人に物を", "人に・物を", "人が前"],
  },
  4: {
    report: "先生、いいニュース。洋楽の歌詞に made me happy が出てきて、すぐ意味がわかったの。",
    q: "でも、この made って「作る」じゃないんだよね。どうしてだったかな？",
    key: "後ろの2つがイコール（me＝happy）なので「〜を…にする」という意味になる",
    f: "me と happy って、どういう関係だったっけ？",
    kw: ["イコール", "＝", "幸せにした", "幸せにする", "にする"],
  },
  5: {
    report: "先生、模試に She is in the room. と同じ形が出ました。迷わず解けました。",
    q: "念のため確認させてください。この is は、She is happy. の is とどう違うんでしたか？",
    key: "後ろが場所なら、is は「いる・ある」の意味になる（イコールではない）",
    f: "in the room の部分は、彼女とイコールなんですか？",
    kw: ["にいる", "にある", "いる・ある", "場所", "存在"],
  },
  6: {
    report: "先生、後輩に I gave him a book. を教えたら、尊敬されました。当然です。",
    q: "ところで、a book を先に言いたいときはどうするのかと聞かれまして…。僕の代わりに答えていただけますか？",
    key: "物を先に言うときは、人の前に to を付ける（I gave a book to him.）",
    f: "I gave a book の後ろは、そのまま him でよいのでしょうか？",
    kw: ["to him", "to を付け", "toを付け", "to をつけ", "toをつけ", "to が必要", "to が要", "toがいる"],
  },
  7: {
    report: "先生！体育祭で彼ピを応援するとき、He runs fast! って言えた！ウケた！",
    q: "でさ、動詞の後ろの言葉って、全部「〜を」になるんだっけ？",
    key: "全部が「〜を」とは限らない。fast のように、動きの様子を足す言葉もある",
    f: "じゃあ fast って、何を足してる言葉？",
    kw: ["様子", "付け足し", "副詞", "どのように", "とは限らない"],
  },
  8: {
    report: "先生、留学生の友だちに Everyone calls me Mio. って言えたよ。すぐ仲良くなれた。",
    q: "でも、me と Mio は逆にしたらだめなんだよね。理由、もう一回聞きたいな。",
    key: "call の後ろは「呼ばれる人→呼び名」の順",
    f: "calls の後ろって、呼ばれる人と呼び名、どっちが先？",
    kw: ["呼ばれる人", "人→呼び名", "人が先", "呼び名が後", "呼び名があと"],
  },
  9: {
    report: "先生、made me a cake と made me happy の違いを、友人に聞かれて答えられました。",
    q: "ですが、見分ける根拠を聞かれて詰まりました。何を見れば見分けられるんでしたか？",
    key: "後ろの2つがイコールかどうかで見分ける（me＝happy、me と a cake はイコールではない）",
    f: "me と a cake、me と happy。それぞれ、どういう関係ですか？",
    kw: ["イコール", "≠", "＝"],
  },
};

// ---------- 報告の出し方(進み具合 state.rep の決まり) ----------

export type ReportMsg = { me: boolean; text: string; time: string };
export type ReportState = {
  // いま開いている報告のトークの番号(答えるまで残る。開いている間は、次を出さない)
  open?: number;
  // 答え終わった(解決した)報告のトークの番号。1つのトークにつき1回だけ
  done: number[];
  // 前に報告が出た日(dayKey)と、今日の抽せんをした日(同じ日に何度も引かない)
  last?: string;
  checked?: string;
  // 開いている報告の、最初に見た時刻と、会話(報告・質問のあと、先生と生徒のやりとり)
  time?: string;
  conv: ReportMsg[];
  // 追い質問をもう出したか
  asked: boolean;
  // 解決のお礼を出した(あとは閉じるだけ。読み込み直したら閉じる)
  fin?: boolean;
};

export const emptyReports = (): ReportState => ({ done: [], conv: [], asked: false });

export const REPORT_MIN_AGE_MS = 2 * 24 * 3600 * 1000; // 解決してから、これ以上たったトークが候補
export const REPORT_CHANCE = 0.5; // 1日のはじめに出る確率
export const REPORT_FORCE_DAYS = 3; // 前の報告からこれだけあいたら、必ず出す

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const dayDiff = (from: string, to: string) => Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000);

// 1日のはじめ(朝7時の区切り)に、報告を出すか決める。同じ日には1回だけ引く。
// ・開いている報告があれば、何もしない(たまらない)
// ・候補:解決ずみで、報告のセリフがあり、まだ報告していず、解決から2日以上たった(solvedAt がなければ、たったとみなす)
// ・1/2 の確率で1件。前の報告から3日あいていたら必ず。予告はしない
// done・solvedAt は進み具合のもの。ログインした人の done は、サーバーの記録に合わせてある
export function rollReport(rep: ReportState, done: Record<string, boolean>, solvedAt: Record<string, number>, today: string, nowMs: number, rand: () => number): ReportState {
  if (rep.checked === today) return rep;
  const base = { ...rep, checked: today };
  if (rep.open !== undefined) return base;
  const candidates = Object.keys(REPORTS)
    .map(Number)
    .filter((k) => done[k] && !rep.done.includes(k) && (solvedAt[k] === undefined || nowMs - solvedAt[k] >= REPORT_MIN_AGE_MS));
  if (!candidates.length) return base;
  const force = rep.last !== undefined && dayDiff(rep.last, today) >= REPORT_FORCE_DAYS;
  if (!force && rand() >= REPORT_CHANCE) return base;
  const k = candidates[Math.min(candidates.length - 1, Math.floor(rand() * candidates.length))];
  return { ...base, open: k, last: today, time: undefined, conv: [], asked: false, fin: undefined };
}

// 保存されていた報告の記録を、今の形にそろえる(古い保存にはない。こわれていたら空から)
export function normalizeReports(raw: unknown): ReportState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return emptyReports();
  const r = raw as Partial<Record<keyof ReportState, unknown>>;
  const isTalk = (k: unknown): k is number => typeof k === "number" && Number.isInteger(k) && k in REPORTS;
  const done = Array.isArray(r.done) ? [...new Set(r.done.filter(isTalk))] : [];
  const conv = Array.isArray(r.conv)
    ? r.conv
        .filter((m): m is ReportMsg => !!m && typeof m === "object" && typeof (m as ReportMsg).me === "boolean" && typeof (m as ReportMsg).text === "string")
        .slice(-40)
        .map((m) => ({ me: m.me, text: m.text.slice(0, 1000), time: typeof m.time === "string" ? m.time.slice(0, 8) : "" }))
    : [];
  const out: ReportState = { done, conv, asked: r.asked === true };
  if (typeof r.last === "string" && DAY.test(r.last)) out.last = r.last;
  if (typeof r.checked === "string" && DAY.test(r.checked)) out.checked = r.checked;
  if (typeof r.time === "string") out.time = r.time.slice(0, 8);
  // お礼を出したあとの保存は、閉じたものとして読む(答えた報告は done に入っている)
  if (isTalk(r.open) && r.fin !== true && !done.includes(r.open)) out.open = r.open;
  else {
    out.conv = [];
    out.asked = false;
    delete out.time;
  }
  return out;
}
