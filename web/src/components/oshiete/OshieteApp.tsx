"use client";

// おしえて英語(サイト版)。画面の流れと言葉は Artifact 版(おしえて英語課/企画チーム/app/oshiete.html)と同じ。
// ・ログインしていない人:最初の3トーク(体験版)だけ。進み具合はこのブラウザに保存
// ・ログインした人:1日3トーク(日本時間の朝7時に次の3つが届く)。進み具合は Supabase に保存
// ・3トーク解決したら、ログインの案内(ログインしていない人だけ)→ レビュー
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DAILY, HINT_VIDEOS, OSHIETE_LOCAL_KEY, TRIAL, dayKey } from "@/lib/oshiete/config";
import { keywordJudge, pickFollowup, type JudgeResponse, type Line } from "@/lib/oshiete/judge";
import { quoteThanks } from "@/lib/oshiete/quote-thanks";
import { REPORTS, rollReport } from "@/lib/oshiete/reports";
import { doneCount, freshState, normalizeState, type Msg, type OshieteState } from "@/lib/oshiete/state";
import { PEOPLE, PHASES, TALKS, type Talk, type Who } from "@/lib/oshiete/talks";
import { IconBack, IconBulb, IconCheck, IconMsg, IconNext, IconSend, IconStar, IconX } from "./icons";

const LOCAL_KEY = OSHIETE_LOCAL_KEY;
const IMG = { logo: "/oshiete/logo.png", grammar: "/oshiete/grammar.png", toeic: "/oshiete/toeic.png", toefl: "/oshiete/toefl.png", done: "/oshiete/talk.png" };
const LOGIN_URL = "/login?next=%2Foshiete";
const SIGNUP_URL = "/signup?next=%2Foshiete";

// サーバーが答えを断った理由(judge の 403)
const BLOCKED: Record<string, string> = {
  limit: "今日の質問はここまでです。明日の朝7時に、また届きます",
  solved: "このトークは、もう解決しています",
  order: "このトークは、まだ開けません",
  unsolved: "この報告には、今は答えられません",
};

type Modal = null | "login" | "review";
type UI = {
  view: "top" | "list" | "chat";
  cur: number;
  judging: Record<number, boolean>;
  note: Record<number, string>;
  hint: boolean;
  leaving: number;
  fresh: boolean;
  bump: boolean;
  showDone: boolean;
  confirmReset: boolean;
  // お礼で、アイコンがはねて光っているトークの番号(-1 はなし)
  glow: number;
  // 開いているチャットが、忘れたころの報告か(S.rep)
  rep: boolean;
  modal: Modal;
};

function now() {
  const d = new Date();
  return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2);
}

function loadLocal(): OshieteState | null {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

// 日付が変わっていたら、今日の数を 0 にもどす(朝7時の区切り)
function rolled(s: OshieteState): { s: OshieteState; fresh: boolean } {
  const today = dayKey();
  return s.day === today ? { s, fresh: false } : { s: { ...s, day: today, dayCount: 0 }, fresh: true };
}

// ログインした人は、1日のはじめに、忘れたころの報告を出すか決める(同じ日は1回だけ。予告はしない)
function withReport(s: OshieteState, loggedIn: boolean): OshieteState {
  if (!loggedIn) return s;
  const r = rollReport(s.rep, s.done, s.solvedAt, dayKey(), Date.now(), Math.random);
  return r === s.rep ? s : { ...s, rep: r };
}

// 3トーク解決したあとに出すポップアップ
function modalFor(s: OshieteState, loggedIn: boolean): Modal {
  if (doneCount(s) < TRIAL || s.flags.reviewed) return null;
  return !loggedIn && !s.flags.loginAsked ? "login" : "review";
}

const say = (s: OshieteState, i: number, text: string, me = false): OshieteState => ({
  ...s,
  conv: { ...s.conv, [i]: [...(s.conv[i] ?? []), { me, text, time: now() } satisfies Msg] },
});

function Avatar({ who, size, shine }: { who: Who; size: number; shine?: boolean }) {
  const p = PEOPLE[who];
  return (
    <span className={shine ? "av shine" : "av"} aria-hidden="true" style={{ width: size, height: size, background: p.color }}>
      <Image src={`/oshiete/av_${who}.png`} alt="" width={size} height={size} />
    </span>
  );
}

// 英語のページの小さなチャットから来たとき(/oshiete?talk=番号&a=書きかけの答え)。
// 今日開けるトークならその番号と答え、開けないトークなら k = -1(一覧を出す)。印がなければ null
function deepLink(s: OshieteState, loggedIn: boolean): { k: number; a: string } | null {
  const params = new URLSearchParams(location.search);
  const raw = params.get("talk");
  if (raw === null) return null;
  const k = Number(raw);
  const quota = loggedIn ? DAILY : TRIAL;
  const used = loggedIn ? Math.min(s.dayCount, DAILY) : Math.min(doneCount(s), TRIAL);
  const open: number[] = [];
  for (let j = 0; j < TALKS.length && open.length < quota - used; j++) if (!s.done[j]) open.push(j);
  return Number.isInteger(k) && open.includes(k) ? { k, a: (params.get("a") ?? "").slice(0, 1000) } : { k: -1, a: "" };
}

export default function OshieteApp({ viewer, saved, devTools }: { viewer: { nickname: string } | null; saved: OshieteState | null; devTools: boolean }) {
  const loggedIn = !!viewer;
  // 最初の状態:ログインした人は Supabase の保存、まだなければ(体験版のあとに初めてログインしたとき)このブラウザの体験版の分を引きつぐ
  const [init] = useState(() => {
    const base = (loggedIn ? saved ?? loadLocal() : loadLocal()) ?? freshState();
    const r = rolled(base);
    r.s = withReport(r.s, loggedIn);
    const deep = deepLink(r.s, loggedIn);
    const s = deep && deep.k >= 0 && !r.s.qtime[deep.k] ? { ...r.s, qtime: { ...r.s.qtime, [deep.k]: now() } } : r.s;
    return { s, fresh: r.fresh, upload: loggedIn && !saved, deep };
  });
  const [S, setS] = useState<OshieteState>(init.s);
  const [ui, setUi] = useState<UI>(() => ({
    view: init.deep ? (init.deep.k >= 0 ? "chat" : "list") : "top", cur: init.deep?.k ?? -1,
    judging: {}, note: {}, hint: false, leaving: -1, fresh: init.fresh, bump: false, showDone: false, confirmReset: false, glow: -1, rep: false,
    modal: modalFor(init.s, loggedIn),
  }));
  const [draft, setDraft] = useState(init.deep?.a ?? "");
  const sRef = useRef(S);

  // 英語のページの小さなチャットから来たときは、アドレスの印(?talk=…&a=…)を消しておく
  useEffect(() => {
    if (init.deep) history.replaceState(null, "", location.pathname);
  }, [init.deep]);
  const box = useRef<HTMLTextAreaElement>(null);
  const msgs = useRef<HTMLDivElement>(null);

  // ---------- 保存 ----------
  const firstSave = useRef(!init.upload);
  useEffect(() => {
    sRef.current = S;
    if (!loggedIn) {
      try {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(S));
      } catch {}
      return;
    }
    // 読み込んだ直後は送らない(体験版を引きついだときだけ、すぐ送る)
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      fetch("/api/oshiete/state", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(S), keepalive: true }).catch(() => {});
    }, 400);
    return () => clearTimeout(timer);
  }, [S, loggedIn]);

  // ログインした人は、ポップアップの状態もこのブラウザに残しておく(ログアウトしたあとに体験版の案内が出ないように)
  useEffect(() => {
    if (!loggedIn || !S.flags.reviewed) return;
    try {
      const local = loadLocal();
      if (local && !local.flags.reviewed) localStorage.setItem(LOCAL_KEY, JSON.stringify({ ...local, flags: { ...local.flags, loginAsked: true, reviewed: true } }));
    } catch {}
  }, [S.flags.reviewed, loggedIn]);

  // 開いたまま朝7時をまたいだら、次の質問を届ける
  useEffect(() => {
    const id = setInterval(() => {
      const r = rolled(sRef.current);
      if (r.fresh) {
        setS(withReport(r.s, loggedIn));
        setUi((u) => ({ ...u, fresh: true }));
      }
    }, 60_000);
    return () => clearInterval(id);
  }, [loggedIn]);

  // トークの一番下を見せる
  useEffect(() => {
    if (msgs.current) msgs.current.scrollTop = msgs.current.scrollHeight;
  }, [S.conv, S.rep.conv, ui.cur, ui.view, ui.judging]);

  // ヒントを Esc で閉じる
  useEffect(() => {
    if (!ui.hint) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setUi((u) => ({ ...u, hint: false }));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [ui.hint]);

  const go = (patch: Partial<UI>) => setUi((u) => ({ ...u, confirmReset: false, fresh: patch.view === "list" ? u.fresh : false, rep: false, ...patch }));

  // ---------- 判定 ----------
  // ログインした人は、解決の判定と記録をサーバーに任せる(ブラウザの手元の判定では解決にしない)。
  // サーバーが断ったとき(今日の分は終わり・解決ずみ・順番がちがう)と、つながらなかったときは blocked を返す
  async function judge(i: number, stage: "q" | "mistake", text: string, before: Line[], report = false): Promise<JudgeResponse | { blocked: string }> {
    const t = TALKS[i];
    try {
      const res = await fetch("/api/oshiete/judge", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ i, stage, text, conv: before.map(({ me, text }) => ({ me, text })), ...(report ? { report: true } : {}) }) });
      if (res.ok) return (await res.json()) as JudgeResponse;
      if (loggedIn && res.status === 403) {
        const body = (await res.json().catch(() => ({}))) as { reason?: string };
        return { blocked: BLOCKED[body.reason ?? ""] ?? "このトークには、今は答えられません" };
      }
    } catch {}
    if (loggedIn) return { blocked: "つながりませんでした。もう一度送ってください" };
    return { ...keywordJudge(t, stage, text), note: "AIの判定が使えなかったので、言葉で簡易判定しました" };
  }

  async function send() {
    const i = ui.cur;
    const t = TALKS[i];
    const text = draft.trim();
    if (!t || !text || ui.judging[i] || S.done[i]) return;
    setDraft("");
    const stage = S.stage[i] ?? "q";
    const before = S.conv[i] ?? [];
    setS((s) => say(s, i, text, true));
    setUi((u) => ({ ...u, judging: { ...u.judging, [i]: true }, note: { ...u.note, [i]: "" } }));
    const started = Date.now();
    const got = await judge(i, stage, text, before);
    const wait = 1200 - (Date.now() - started);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    if ("blocked" in got) {
      // 送った答えをもどして、理由を出す(解決にも、生徒の返事にもしない)
      setUi((u) => ({ ...u, judging: { ...u.judging, [i]: false }, note: { ...u.note, [i]: got.blocked } }));
      setS((s) => ({ ...s, conv: { ...s.conv, [i]: (s.conv[i] ?? []).slice(0, -1) } }));
      setDraft((d) => d || text);
      return;
    }
    const verdict = got;
    setUi((u) => ({ ...u, judging: { ...u.judging, [i]: false }, note: { ...u.note, [i]: verdict.note ?? "" } }));
    // 別のトークや画面に移っていても、返事はこのトークに残す
    if (stage === "mistake") {
      if (verdict.result === "solved") return solve(i, verdict.quote);
      setS((s) => {
        const n = s.tries[i] ?? 0;
        const lines = PEOPLE[t.who].retry;
        return { ...say(s, i, lines[n % lines.length]), tries: { ...s.tries, [i]: n + 1 } };
      });
      return;
    }
    if (verdict.result === "solved") {
      if (t.mistake) {
        const m = t.mistake.t;
        setS((s) => ({ ...say(s, i, m), stage: { ...s.stage, [i]: "mistake" } }));
        return;
      }
      return solve(i, verdict.quote);
    }
    // 用意した追い質問(同じものは2回出さない)か、ヒントを見るお願い(判定が n・追い質問を2つとも出し終わったとき)
    const id = verdict.result === "followup" ? verdict.id : "f1";
    setS((s) => {
      const used = s.used[i] ?? [];
      const { nudge } = PEOPLE[t.who];
      const pick = pickFollowup(id, used, s.conv[i] ?? [], nudge);
      const next = say(s, i, pick >= 0 ? t.f[pick] : nudge);
      return pick >= 0 ? { ...next, used: { ...s.used, [i]: [...used, pick] } } : next;
    });
  }

  // ---------- 忘れたころの報告(B) ----------
  const sayRep = (s: OshieteState, text: string, me = false): OshieteState => ({ ...s, rep: { ...s.rep, conv: [...s.rep.conv, { me, text, time: now() }] } });

  // 報告への答え。判定はサーバー(解決ずみのトークだけ受ける)。解決の記録も、1日の数も変えない
  async function sendReport() {
    const i = S.rep.open;
    const r = i === undefined ? undefined : REPORTS[i];
    const text = draft.trim();
    if (i === undefined || !r || !text || ui.judging[i] || S.rep.fin) return;
    setDraft("");
    const before = S.rep.conv;
    setS((s) => sayRep(s, text, true));
    setUi((u) => ({ ...u, judging: { ...u.judging, [i]: true }, note: { ...u.note, [i]: "" } }));
    const started = Date.now();
    const got = await judge(i, "q", text, before, true);
    const wait = 1200 - (Date.now() - started);
    if (wait > 0) await new Promise((res) => setTimeout(res, wait));
    if ("blocked" in got) {
      setUi((u) => ({ ...u, judging: { ...u.judging, [i]: false }, note: { ...u.note, [i]: got.blocked } }));
      setS((s) => ({ ...s, rep: { ...s.rep, conv: s.rep.conv.slice(0, -1) } }));
      setDraft((d) => d || text);
      return;
    }
    setUi((u) => ({ ...u, judging: { ...u.judging, [i]: false }, note: { ...u.note, [i]: got.note ?? "" } }));
    if (got.result === "solved") return solveReport(i, got.quote);
    // まだのとき:追い質問(1つだけ)か、ヒントを見るお願い
    const id = got.result === "followup" ? got.id : "f1";
    setS((s) => {
      const { nudge } = PEOPLE[TALKS[i].who];
      if (pickFollowup(id, s.rep.asked ? [0, 1] : [], s.rep.conv, nudge) < 0) return sayRep(s, nudge);
      const next = sayRep(s, r.f);
      return { ...next, rep: { ...next.rep, asked: true } };
    });
  }

  // 報告が解決したとき:お礼(Aと同じ)を出して、少しあとに閉じる。もう出ない(done に入れる)
  function solveReport(i: number, quote?: string) {
    const who = TALKS[i].who;
    const quoted = quote ? quoteThanks(who, quote) : null;
    setS((s) => {
      const next = sayRep(s, quoted ?? PEOPLE[who].thanks);
      return { ...next, rep: { ...next.rep, done: [...s.rep.done, i], fin: true } };
    });
    if (quoted) {
      setUi((u) => ({ ...u, glow: i }));
      setTimeout(() => setUi((u) => (u.glow === i ? { ...u, glow: -1 } : u)), 2600);
    }
    setTimeout(() => {
      setS((s) => (s.rep.open === i ? { ...s, rep: { ...s.rep, open: undefined, fin: undefined, conv: [], asked: false, time: undefined } } : s));
      setUi((u) => (u.view === "chat" && u.rep ? { ...u, view: "list", hint: false, rep: false } : u));
    }, quoted ? 3800 : 1700);
  }

  // 「ありがとう」を出した瞬間に解決を記録する(そのあとは送れない。読み込み直しても解決のまま)。
  // quote(先生の言葉からの引用。サーバーで確かめたもの)があれば、引用つきのお礼で、アイコンがはねて光る
  function solve(i: number, quote?: string) {
    const who = TALKS[i].who;
    const quoted = quote ? quoteThanks(who, quote) : null;
    setS((s) => ({ ...say(s, i, quoted ?? PEOPLE[who].thanks), done: { ...s.done, [i]: true }, solvedAt: { ...s.solvedAt, [i]: Date.now() }, dayCount: s.dayCount + 1 }));
    if (quoted) {
      setUi((u) => ({ ...u, glow: i }));
      setTimeout(() => setUi((u) => (u.glow === i ? { ...u, glow: -1 } : u)), 2600);
    }
    setTimeout(() => {
      // そのトークを開いたままのときだけ、一覧にもどって「解決！」を見せる
      let moved = false;
      setUi((u) => {
        if (u.view !== "chat" || u.cur !== i) return u;
        moved = true;
        return { ...u, view: "list", hint: false, leaving: i };
      });
      setTimeout(() => {
        const modal = modalFor(sRef.current, loggedIn);
        if (modal === "login") setS((s) => ({ ...s, flags: { ...s.flags, loginAsked: true } }));
        setUi((u) => ({ ...u, leaving: -1, bump: true, modal: u.modal ?? modal }));
        setTimeout(() => setUi((u) => ({ ...u, bump: false })), 900);
      }, moved ? 1100 : 0);
    }, quoted ? 3800 : 1700);
  }

  // ---------- 画面 ----------
  const done = doneCount(S);
  const quota = loggedIn ? DAILY : TRIAL;
  const used = loggedIn ? Math.min(S.dayCount, DAILY) : Math.min(done, TRIAL);
  const chipLabel = (loggedIn ? "今日 " : "体験 ") + used + "/" + quota;

  let screen: React.ReactNode;
  // 画面は関数として呼ぶ(コンポーネントにすると、描き直すたびに入力欄が作り直されて、文字が消える)
  if (ui.view === "top") screen = topView();
  else if (ui.view === "list") screen = listView();
  else screen = chatView();

  return (
    <div className="app">
      {screen}
      {ui.modal === "login" && (
        <LoginModal
          onSkip={() => {
            setS((s) => ({ ...s, flags: { ...s.flags, loginAsked: true } }));
            setUi((u) => ({ ...u, modal: "review" }));
          }}
        />
      )}
      {ui.modal === "review" && (
        <ReviewModal
          onClose={() => {
            setS((s) => ({ ...s, flags: { ...s.flags, loginAsked: true, reviewed: true } }));
            setUi((u) => ({ ...u, modal: null }));
          }}
        />
      )}
    </div>
  );

  function topView() {
    const subj = [
      { id: "grammar", name: "基本英文法", icon: IMG.grammar, color: "#FFD3B0", tags: ["すべての土台", "学び直し"], prog: "解決 " + done + "/" + TALKS.length },
      { id: "toeic", name: "TOEIC", icon: IMG.toeic, color: "#CFE3FF", tags: ["就職", "昇進"], soon: true },
      { id: "toefl", name: "TOEFL", icon: IMG.toefl, color: "#D3EEDA", tags: ["留学", "大学院"], soon: true },
    ];
    return (
      <div className="view">
        <div className="top-head pad">
          <div className="brand">
            <b><Image src={IMG.logo} alt="" width={30} height={30} />おしえて英語</b>
            <span className="pill">{chipLabel}</span>
          </div>
          <h1>何を教える？</h1>
          <p className="lead">あなたが先生。生徒の質問に答えるほど、自分の英語が身につきます。</p>
          {!loggedIn && <p className="trialnote">ログインしなくても、最初の3つの質問を体験できます。続きは、ログインすると毎朝3つずつ届きます。</p>}
        </div>
        <div className="subjects pad">
          {subj.map((c) => (
            <button key={c.id} type="button" className="subject" disabled={!!c.soon} onClick={() => go({ view: "list" })}>
              <span className="ic" aria-hidden="true" style={{ background: c.color }}><Image src={c.icon} alt="" width={64} height={64} /></span>
              <span className="body">
                <span className="name">{c.name}</span>
                <span className="tags">
                  {c.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                  {c.soon && <span className="tag soon">準備中</span>}
                </span>
                {c.prog && <span className="prog">{c.prog}</span>}
              </span>
              {!c.soon && <IconNext />}
            </button>
          ))}
        </div>
        <div className="foot pad">
          <span className="toplinks">
            <Link href="/">まなビレッジ</Link>
            {loggedIn ? <Link href="/mypage">マイページ（{viewer?.nickname}）</Link> : <a href={LOGIN_URL}>ログイン</a>}
          </span>
        </div>
        {/* テスト用のボタンは開発中だけ(本番では、進み具合を消したり日付を進めたりできない) */}
        {devTools && (
          <div className="foot pad">
            <button type="button" className="ghost" onClick={() => { setS((s) => ({ ...s, dayCount: 0 })); go({ fresh: true }); }}>
              テスト用：次の日にする
            </button>
            {loggedIn && (
              <button
                type="button"
                className="ghost"
                onClick={() =>
                  setS((s) => {
                    // 解決ずみのトークを3日前に解決したことにして、報告を必ず出す
                    const solvedAt = { ...s.solvedAt };
                    for (const k of Object.keys(s.done)) solvedAt[k] = Date.now() - 3 * 86400000;
                    return { ...s, solvedAt, rep: rollReport({ ...s.rep, checked: undefined }, s.done, solvedAt, dayKey(), Date.now(), () => 0) };
                  })
                }
              >
                テスト用：報告を出す
              </button>
            )}
            <button type="button" className="ghost" onClick={() => setUi((u) => ({ ...u, confirmReset: true }))}>テスト用：はじめからやり直す</button>
          </div>
        )}
        {devTools && ui.confirmReset && (
          <div className="foot pad">
            <span className="lead">進み具合を全部消します。</span>
            <button type="button" className="ghost" onClick={() => { setS({ ...freshState(), flags: S.flags }); go({}); }}>消す</button>
            <button type="button" className="ghost" onClick={() => go({})}>やめる</button>
          </div>
        )}
      </div>
    );
  }

  function listView() {
    const n = TALKS.findIndex((_, k) => !S.done[k]);
    const trialOver = !loggedIn && done >= TRIAL;
    const rest = Math.max(0, quota - used);
    const shown: number[] = [];
    for (let k = 0; k < TALKS.length && shown.length < rest; k++) if (!S.done[k]) shown.push(k);
    if (ui.leaving >= 0 && !shown.includes(ui.leaving)) shown.unshift(ui.leaving);
    // 見出し:並んでいるトークのフェーズ。2つにまたがる日は「フェーズ1・2」
    const phs: number[] = [];
    shown.forEach((k) => { if (!phs.includes(TALKS[k].ph)) phs.push(TALKS[k].ph); });
    if (!phs.length) phs.push(TALKS[n >= 0 ? n : TALKS.length - 1].ph);
    let label: string;
    if (phs.length > 1) label = "フェーズ" + phs.join("・");
    else {
      const inPh = TALKS.map((_, k) => k).filter((k) => TALKS[k].ph === phs[0]);
      label = PHASES[phs[0] - 1].name + "・" + inPh.filter((k) => S.done[k]).length + "/" + inPh.length;
    }
    const arrive = ui.fresh && shown.length > 0;
    let empty: React.ReactNode = null;
    if (rest === 0 && ui.leaving < 0 && n >= 0) {
      empty = trialOver ? (
        <div className="empty">
          <Image src={IMG.done} alt="" width={128} height={128} />
          <b>体験版はここまで！</b>
          <span>おつかれさまでした、先生。<br />ログインすると、毎朝7時に新しい質問が3つずつ届きます。</span>
          <span className="acts">
            <a className="btn primary" href={LOGIN_URL}>ログインして続ける</a>
            <a className="btn" href={SIGNUP_URL}>無料で登録する</a>
          </span>
        </div>
      ) : (
        <div className="empty">
          <Image src={IMG.done} alt="" width={128} height={128} />
          <b>今日の質問はここまで！</b>
          <span>おつかれさまでした、先生。<br />明日の朝7時に、また生徒が質問しに来ます。</span>
        </div>
      );
    }
    if (n < 0 && ui.leaving < 0) {
      empty = (
        <div className="empty">
          <Image src={IMG.done} alt="" width={128} height={128} />
          <b>質問はぜんぶ解決！</b>
          <span>基本英文法の質問は、ひととおり答えました。</span>
        </div>
      );
    }
    // 解決したトーク(新しい順)。開くと会話を読み返せる
    const doneList = Object.keys(S.done).map(Number).filter((k) => S.done[k] && k !== ui.leaving)
      .sort((a, b) => (S.solvedAt[b] ?? b) - (S.solvedAt[a] ?? a));
    const qTime = (k: number) => S.qtime[k] ?? now();
    return (
      <div className="view">
        <div className="bar pad">
          <button type="button" className="iconbtn" aria-label="科目の選択にもどる" onClick={() => go({ view: "top" })}><IconBack /></button>
          <div className="t"><b>基本英文法</b><span>{label}</span></div>
          <span className={"chip" + (ui.bump ? " bump" : "")}><IconCheck />{chipLabel}</span>
        </div>
        <div className="list">
          {arrive && <div className="toast" role="status"><span><IconMsg />新しい質問が届きました</span></div>}
          {loggedIn && S.rep.open !== undefined && !S.rep.fin && REPORTS[S.rep.open] && reportRow(S.rep.open)}
          {shown.map((k) => {
            const t = TALKS[k];
            const p = PEOPLE[t.who];
            const conv = S.conv[k] ?? [];
            const answered = conv.some((m) => m.me);
            const last = conv.length ? conv[conv.length - 1].text : t.q[t.q.length - 1];
            const cls = ui.leaving === k ? "row leaving" : arrive ? "row arriving" : "row";
            return (
              <div key={k} className={cls}>
                <button type="button" className="talk pad" onClick={() => openTalk(k)}>
                  <Avatar who={t.who} size={54} />
                  <span className="mid">
                    <span className="who"><b>{p.name}</b><span className="topic">{t.topic}</span></span>
                    <span className="last">{last}</span>
                  </span>
                  <span className="side"><span>{qTime(k)}</span>{!answered && <span className="unread" aria-label="未回答" />}</span>
                </button>
                {ui.leaving === k && <div className="pop" aria-live="polite"><span className="badge"><IconCheck />解決！</span></div>}
              </div>
            );
          })}
          {empty}
          {doneList.length > 0 && (
            <div className="donebox">
              <button type="button" className="donehead pad" aria-expanded={ui.showDone} onClick={() => setUi((u) => ({ ...u, showDone: !u.showDone }))}>
                <IconCheck />解決したトーク（{doneList.length}）<span className={"caret" + (ui.showDone ? " open" : "")}><IconNext /></span>
              </button>
              {ui.showDone && doneList.map((k) => {
                const t = TALKS[k];
                return (
                  <button key={k} type="button" className="talk done pad" onClick={() => openTalk(k)}>
                    <Avatar who={t.who} size={40} />
                    <span className="mid"><span className="who"><b>{PEOPLE[t.who].name}</b><span className="topic">{t.topic}</span></span></span>
                    <span className="side"><span className="ok"><IconCheck />解決</span></span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 一覧のいちばん上に出す「報告」(忘れたころに、生徒が報告に来た)
  function reportRow(k: number) {
    const t = TALKS[k];
    const p = PEOPLE[t.who];
    const conv = S.rep.conv;
    const answered = conv.some((m) => m.me);
    const last = conv.length ? conv[conv.length - 1].text : REPORTS[k].q;
    return (
      <div key={"report-" + k} className="row">
        <button type="button" className="talk report pad" onClick={() => openReport(k)}>
          <Avatar who={t.who} size={54} />
          <span className="mid">
            <span className="who"><b>{p.name}</b><span className="rbadge">報告</span><span className="topic">{t.topic}</span></span>
            <span className="last">{last}</span>
          </span>
          <span className="side"><span>{S.rep.time ?? ""}</span>{!answered && <span className="unread" aria-label="未回答" />}</span>
        </button>
      </div>
    );
  }

  function openReport(k: number) {
    if (ui.leaving >= 0) return;
    if (!S.rep.time) setS((s) => ({ ...s, rep: { ...s.rep, time: now() } }));
    go({ view: "chat", cur: k, hint: false, rep: true });
  }

  function openTalk(k: number) {
    if (ui.leaving >= 0) return;
    // 生徒の質問の時刻:はじめて開いたときに記録する(先生の返事より後の時刻に見えないように)
    if (!S.qtime[k]) setS((s) => ({ ...s, qtime: { ...s.qtime, [k]: now() } }));
    go({ view: "chat", cur: k, hint: false });
  }

  function chatView() {
    // 忘れたころの報告のチャットか(いつものトークとは別の会話。S.rep に持つ)
    const ro = S.rep.open;
    const R = ui.rep && ro !== undefined ? REPORTS[ro] : undefined;
    const i = R && ro !== undefined ? ro : ui.cur;
    const t = TALKS[i];
    const p = PEOPLE[t.who];
    const solved = R ? !!S.rep.fin : !!S.done[i];
    const busy = !!ui.judging[i];
    const qt = (R ? S.rep.time : S.qtime[i]) ?? now();
    const list: Msg[] = R
      ? [{ me: false, text: R.report, time: qt }, { me: false, text: R.q, time: qt }, ...S.rep.conv]
      : [...t.q.map((q) => ({ me: false, text: q, time: qt })), ...(S.conv[i] ?? [])];
    const lastStudent = list.map((m) => m.me).lastIndexOf(false);
    return (
      <div className="view">
        <div className="bar pad">
          <button type="button" className="iconbtn" aria-label="トーク選択にもどる" onClick={() => go({ view: "list", hint: false })}><IconBack /></button>
          <Avatar who={t.who} size={40} shine={ui.glow === i} />
          <div className="t"><b>{p.name}{R && <span className="rbadge">報告</span>}</b><span className="two">{t.topic}</span></div>
          <button type="button" className="hintbtn" onClick={() => setUi((u) => ({ ...u, hint: true }))}><IconBulb />ヒント</button>
        </div>
        <div className="msgs pad" ref={msgs}>
          <span className="day">今日</span>
          {list.map((m, n) =>
            m.me ? (
              <div key={n} className="m me"><div className="bub">{m.text}</div><time>既読　{m.time}</time></div>
            ) : (
              <div key={n} className="m"><Avatar who={t.who} size={36} shine={ui.glow === i && n === lastStudent} /><div className="col"><div className="bub">{m.text}</div><time>{m.time}</time></div></div>
            ),
          )}
          {busy && <div className="m"><Avatar who={t.who} size={36} /><span className="dots" aria-label="生徒が考えています"><i /><i /><i /></span></div>}
          {solved && <span className="solved"><IconCheck />{R ? "この報告に答えました" : "このトピックは解決しました"}</span>}
          {ui.note[i] && <span className="note">{ui.note[i]}</span>}
        </div>
        <div className="compose pad">
          <label htmlFor="answer" className="sr">先生として答える</label>
          <textarea
            id="answer"
            ref={box}
            rows={1}
            value={draft}
            placeholder={solved ? (R ? "答えました" : "解決しました") : busy ? "生徒が考えています…" : "先生として答えよう…"}
            disabled={solved || busy}
            onChange={(e) => {
              setDraft(e.target.value);
              const el = e.target;
              el.style.height = "auto";
              el.style.height = Math.min(el.scrollHeight, 140) + "px";
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault();
                void (R ? sendReport() : send());
              }
            }}
          />
          <button type="button" className="send" aria-label="送る" disabled={solved || busy} onClick={() => void (R ? sendReport() : send())}><IconSend /></button>
        </div>
        {ui.hint && <HintSheet t={t} onClose={() => setUi((u) => ({ ...u, hint: false }))} />}
      </div>
    );
  }
}

function HintSheet({ t, onClose }: { t: Talk; onClose: () => void }) {
  const ph = PHASES[t.ph - 1];
  const yt = HINT_VIDEOS[t.video];
  return (
    <div className="shade" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="ヒント">
        <div className="sheet-head pad">
          <div className="t"><small>ヒント</small><b>{t.topic}</b></div>
          <button type="button" className="iconbtn close" aria-label="ヒントを閉じる" autoFocus onClick={onClose}><IconX /></button>
        </div>
        <div className="sheet-body pad">
          {yt && (
            <div className="ytwrap">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}?rel=0&playsinline=1`}
                title={`ヒント動画：${t.topic}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
          )}
          <h2>{yt ? "動画を見られないときは、こちら" : "解説"}</h2>
          <div className="explain">{t.hint}</div>
          <h2>{ph.mapTitle}</h2>
          <div className="map">{ph.map}</div>
        </div>
      </div>
    </div>
  );
}

function Perk({ children }: { children: React.ReactNode }) {
  return <li><IconCheck />{children}</li>;
}

function LoginModal({ onSkip }: { onSkip: () => void }) {
  return (
    <div className="modal-shade">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="login-title">
        <Image className="art" src={IMG.done} alt="" width={96} height={96} />
        <h2 id="login-title">3つの質問、解決しました！</h2>
        <p>おつかれさまでした、先生。ログイン・登録（無料）すると、続きの質問に答えられます。</p>
        <ul className="perks">
          <Perk>毎朝7時に、新しい質問が3つずつ届きます</Perk>
          <Perk>進み具合が保存され、ほかの端末でも続きから</Perk>
          <Perk>質問が届いたら、メールでお知らせ</Perk>
        </ul>
        <a className="btn primary" href={LOGIN_URL}>ログインして続ける</a>
        <a className="btn" href={SIGNUP_URL}>無料で登録する</a>
        <button type="button" className="btn text" onClick={onSkip}>今はしない</button>
      </div>
    </div>
  );
}

function ReviewModal({ onClose }: { onClose: () => void }) {
  const [rating, setRating] = useState(0);
  const [best, setBest] = useState("");
  const [hard, setHard] = useState("");
  const [state, setState] = useState<"edit" | "sending" | "sent" | "error">("edit");

  async function submit() {
    if (!rating) return;
    setState("sending");
    try {
      const res = await fetch("/api/oshiete/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating, best, hard }) });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="modal-shade">
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="review-done">
          <Image className="art" src={IMG.done} alt="" width={96} height={96} />
          <h2 id="review-done">ありがとうございました！</h2>
          <p>いただいた声は、おしえて英語をよくするために使わせていただきます。</p>
          <button type="button" className="btn primary" autoFocus onClick={onClose}>閉じる</button>
        </div>
      </div>
    );
  }
  return (
    <div className="modal-shade">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="review-title">
        <h2 id="review-title">感想を聞かせてください</h2>
        <p className="q">おしえて英語はどうでしたか？</p>
        <div className="stars" role="radiogroup" aria-label="5段階の評価">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n}つ星`} className={"star" + (n <= rating ? " on" : "")} onClick={() => setRating(n)}>
              <IconStar />
            </button>
          ))}
        </div>
        <label>
          先生になって教えてみて、いちばんよかったところはどこですか？
          <span className="opt">（空のままでも送れます）</span>
          <textarea value={best} maxLength={2000} onChange={(e) => setBest(e.target.value)} />
        </label>
        <label>
          分かりにくかったところ・やりにくかったところはどこですか？
          <span className="opt">（空のままでも送れます）</span>
          <textarea value={hard} maxLength={2000} onChange={(e) => setHard(e.target.value)} />
        </label>
        {state === "error" && <p className="err" role="alert">送れませんでした。時間をおいて、もう一度お試しください。</p>}
        <button type="button" className="btn primary" disabled={!rating || state === "sending"} onClick={() => void submit()}>
          {state === "sending" ? "送信中…" : rating ? "送る" : "★を選んでください"}
        </button>
        <button type="button" className="btn text" onClick={onClose}>今はしない</button>
      </div>
    </div>
  );
}
