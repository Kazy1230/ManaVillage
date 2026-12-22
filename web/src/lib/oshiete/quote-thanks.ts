// 「刺さった反応」(A):解決が確定したとき、生徒が先生の言葉の一部を引用してお礼を言う。
// 引用(quote)は AI が先生の言葉から抜き出す。生徒のセリフはここにある固定の型だけ(AI には書かせない)。
// 外のものを import しない(node で直接テストできるように)。テスト:web/scripts/test-oshiete-extra.mjs
// セリフの正本:おしえて英語課\企画チーム\企画\刺さった反応と報告_案1.md(Kaz の確認まち)

export const QUOTE_THANKS: Record<string, string[]> = {
  haru: [
    "「{q}」って、それだ！！わかった！ぼく天才になったかも！",
    "うおお！「{q}」で全部つながった！先生、天才！ぼくも天才！",
    "「{q}」…えっ、そういうこと！？わかったー！！",
  ],
  riko: [
    "「{q}」って聞いたら一発でわかった！先生神じゃん",
    "まって、「{q}」がわかりやすすぎる。ノートに書いとく！",
    "え、「{q}」ってそういうこと？すっきりした〜！ありがと！",
  ],
  takumi: [
    "「{q}」…美しい説明です。この僕の理解の早さも、さすがですが。",
    "理解しました。「{q}」は、僕の名言集に加えておきます。",
    "「{q}」ですか。先生、なかなかやりますね。僕ほどではありませんが。",
  ],
  satoru: [
    "「{q}」で筋が通りました。ありがとうございます。",
    "「{q}」…なるほど、反論が見つかりません。納得です。",
    "そこが知りたかったんです。「{q}」なら、根拠として十分です。",
  ],
  mio: [
    "「{q}」って言い方、好きだな。すっきりした！",
    "「{q}」でわかっちゃった。先生、教えるの上手だね。",
    "先生の「{q}」忘れないようにするね。ありがとう。",
  ],
};

export const QUOTE_MIN = 4;
export const QUOTE_MAX = 30;

// AI が返した quote を確かめる(最後の句読点は落とす)。先生が送った1つのメッセージにそのまま含まれる／4〜30字／改行・「」・『』なし。
// だめなら undefined(いつもの固定のお礼を使う)
export function checkQuote(quote: unknown, teacherLines: readonly string[]): string | undefined {
  if (typeof quote !== "string") return undefined;
  // 最後の「。」「、」は落とす(お礼の「」の直後に句読点が重ならないように)。落としたあとも、先生の言葉に入っていること
  const q = quote.trim().replace(/[。、]+$/, "").trim();
  const len = [...q].length;
  if (len < QUOTE_MIN || len > QUOTE_MAX) return undefined;
  if (/[\r\n「」『』]/.test(q)) return undefined;
  return teacherLines.some((line) => line.includes(q)) ? q : undefined;
}

// 引用つきのお礼。型は rand(0以上1未満)で選ぶ
export function quoteThanks(who: string, quote: string, rand: number = Math.random()): string | null {
  const types = QUOTE_THANKS[who];
  if (!types || !checkQuote(quote, [quote])) return null;
  const k = Math.min(types.length - 1, Math.max(0, Math.floor(rand * types.length)));
  return types[k].replace("{q}", quote);
}
