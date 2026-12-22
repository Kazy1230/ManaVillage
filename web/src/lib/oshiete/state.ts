// 進み具合の形(Artifact 版と同じ。ログインしていない人はブラウザに、ログインした人は Supabase の oshiete_progress.state に保存する)
import { DAILY, TRIAL, dayKey } from "@/lib/oshiete/config";
import { emptyReports, normalizeReports, type ReportState } from "@/lib/oshiete/reports";

export type Msg = { me: boolean; text: string; time: string };
export type Stage = "q" | "mistake";

export type OshieteState = {
  done: Record<string, boolean>;
  day: string;
  dayCount: number;
  conv: Record<string, Msg[]>;
  stage: Record<string, Stage>;
  used: Record<string, number[]>;
  // 言い直しを頼んだ回数(言い方を順に回す)
  tries: Record<string, number>;
  qtime: Record<string, string>;
  solvedAt: Record<string, number>;
  // ログインの案内・レビューを出したかどうか
  flags: { loginAsked?: boolean; reviewed?: boolean };
  // 忘れたころの報告(reports.ts)。TALKS の番号でひも付くので、並びを変えるときは読み替える
  rep: ReportState;
  // 質問の並びの版(下の TALKS_VERSION)。done や conv は質問の番号でひも付くので、並びが変わったら読み替える
  v: number;
};

// 2(2026-12-11):38番「It may rain.／He must be tired.」を may(38)と must(39)に分け、最後の「助動詞って何」が 39 → 40
export const TALKS_VERSION = 2;

export function freshState(): OshieteState {
  return { done: {}, day: dayKey(), dayCount: 0, conv: {}, stage: {}, used: {}, tries: {}, qtime: {}, solvedAt: {}, flags: {}, rep: emptyReports(), v: TALKS_VERSION };
}

// 保存されていた値を、今の形にそろえる(足りない項目は空で補う)
export function normalizeState(raw: unknown): OshieteState | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Partial<OshieteState>;
  if (!r.done || typeof r.done !== "object") return null;
  const s = { ...freshState(), ...r, flags: { ...(r.flags ?? {}) }, rep: normalizeReports(r.rep) } as OshieteState;
  return r.v === TALKS_VERSION ? s : fromFirstOrder(s);
}

// 版のない保存(3人・40問のころ)を、今の番号にそろえる
function fromFirstOrder(s: OshieteState): OshieteState {
  const move = <T,>(m: Record<string, T> | undefined) => {
    const out = { ...(m ?? {}) };
    if ("39" in out) {
      out["40"] = out["39"];
      delete out["39"];
    }
    return out;
  };
  const next: OshieteState = {
    ...s,
    done: move(s.done),
    conv: move(s.conv),
    stage: move(s.stage),
    used: move(s.used),
    tries: move(s.tries),
    qtime: move(s.qtime),
    solvedAt: move(s.solvedAt),
    v: TALKS_VERSION,
  };
  // 分ける前の1問を解決していた人は、may も must も解決ずみ
  if (next.done["38"]) {
    next.done["39"] = true;
    if (next.solvedAt["38"]) next.solvedAt["39"] = next.solvedAt["38"];
  }
  // 途中の会話が今の質問と合わないものは、はじめからにする(38:質問が may だけになった。8:わざと間違いの名前が変わった)
  const restart = [...(next.done["38"] ? [] : ["38"]), ...(!next.done["8"] && next.stage["8"] === "mistake" ? ["8"] : [])];
  for (const k of restart) {
    delete next.conv[k];
    delete next.stage[k];
    delete next.used[k];
  }
  return next;
}

export const doneCount = (s: OshieteState) => Object.keys(s.done).filter((k) => s.done[k]).length;

// 今日まだ答えられる質問の番号(おしえて英語のアプリの一覧と同じ:解決していないトークを前から、残りの数だけ)。
// ログインしていない人は体験版の3つ、ログインした人は1日3つ(日付が変わっていたら今日の数は 0)
export function openTalkList(s: Pick<OshieteState, "done" | "day" | "dayCount">, count: number, loggedIn: boolean): number[] {
  const used = loggedIn ? Math.min(s.day === dayKey() ? s.dayCount : 0, DAILY) : Math.min(doneCount(s as OshieteState), TRIAL);
  const rest = (loggedIn ? DAILY : TRIAL) - used;
  const list: number[] = [];
  for (let k = 0; k < count && list.length < rest; k++) if (!s.done[k]) list.push(k);
  return list;
}
