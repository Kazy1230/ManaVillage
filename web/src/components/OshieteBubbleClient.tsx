"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DAILY, OSHIETE_LOCAL_KEY, TRIAL, dayKey } from "@/lib/oshiete/config";
import { normalizeState } from "@/lib/oshiete/state";
import { sectionOfPath } from "@/lib/sections";

export type BubbleTalk = { name: string; profile: string; color: string; av: string; q: string };

// 小さくしたかどうかは、ブラウザのタブを閉じるまで覚えておく(ページを移るたびに開き直さない)
const MIN_KEY = "oshiete-bubble-min";
// 生徒と質問を切り替える間隔(質問を読み切れる長さ)
const ROTATE_MS = 6000;

// 今日まだ答えられる質問(おしえて英語のアプリの一覧と同じ:解決していないトークを前から、残りの数だけ)。
// ログインしていない人は体験版の3つ、ログインした人は1日3つ
function openTalks(count: number, loggedIn: boolean): number[] {
  let s: { done?: Record<string, boolean>; day?: string; dayCount?: number } = {};
  try {
    const raw = localStorage.getItem(OSHIETE_LOCAL_KEY);
    if (raw) s = normalizeState(JSON.parse(raw)) ?? {};
  } catch {}
  const done = s.done ?? {};
  const used = loggedIn
    ? Math.min(s.day === dayKey() ? s.dayCount ?? 0 : 0, DAILY)
    : Math.min(Object.values(done).filter(Boolean).length, TRIAL);
  const rest = (loggedIn ? DAILY : TRIAL) - used;
  const list: number[] = [];
  for (let k = 0; k < count && list.length < rest; k++) if (!done[k]) list.push(k);
  return list;
}

export default function OshieteBubbleClient({ talks, loggedIn }: { talks: BubbleTalk[]; loggedIn: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const show = sectionOfPath(pathname) === "english";
  const [list, setList] = useState<number[]>([]);
  const [pos, setPos] = useState(0);
  const [fading, setFading] = useState(false);
  const [min, setMin] = useState(false);
  const [draft, setDraft] = useState("");
  const [hold, setHold] = useState(false);

  // ブラウザに残っている進み具合と、小さくしたかどうかを読む(画面に出したあと)
  useEffect(() => {
    if (!show) return;
    const id = requestAnimationFrame(() => {
      setList(openTalks(talks.length, loggedIn));
      setPos(0);
      try {
        setMin(sessionStorage.getItem(MIN_KEY) === "1");
      } catch {}
    });
    return () => cancelAnimationFrame(id);
  }, [show, talks.length, loggedIn]);

  // 質問が2つ以上残っていれば、生徒と質問を順に切り替える。
  // マウスを乗せている間・入力欄を使っている間・答えを書きかけの間は止める
  const paused = hold || draft.trim() !== "";
  useEffect(() => {
    if (list.length < 2 || paused) return;
    let swap: ReturnType<typeof setTimeout> | undefined;
    const id = setInterval(() => {
      setFading(true);
      swap = setTimeout(() => {
        setPos((p) => (p + 1) % list.length);
        setFading(false);
      }, 250);
    }, ROTATE_MS);
    return () => {
      clearInterval(id);
      if (swap) clearTimeout(swap);
      setFading(false);
    };
  }, [list.length, paused]);

  if (!show || list.length === 0) return null;
  const k = list[pos % list.length];
  const t = talks[k];

  const minimize = (v: boolean) => {
    setMin(v);
    try {
      sessionStorage.setItem(MIN_KEY, v ? "1" : "0");
    } catch {}
  };
  // アプリのこのトークを開く。書きかけの答えがあれば、入力欄に入れておく
  const open = () => {
    const a = draft.trim().slice(0, 1000);
    router.push(`/oshiete?talk=${k}${a ? `&a=${encodeURIComponent(a)}` : ""}`);
  };

  const avatar = (size: number) => (
    <span className="ob-av" style={{ width: size, height: size, background: t.color }}>
      <Image src={t.av} alt="" width={size} height={size} />
    </span>
  );

  if (min) {
    return (
      <button type="button" className="ob-mini" aria-label={`おしえて英語：${t.name}の質問を開く`} onClick={() => minimize(false)}>
        {avatar(52)}
        <span className="ob-dot" aria-hidden="true" />
      </button>
    );
  }

  return (
    <aside
      className="ob"
      aria-label="おしえて英語"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHold(false);
      }}
    >
      <button type="button" className="ob-x" aria-label="小さくする" onClick={() => minimize(true)}>
        <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      </button>
      <div className={"ob-turn" + (fading ? " out" : "")} aria-live="polite">
        <div className="ob-head">
          <span className="ob-app">おしえて英語</span>
          <span className="ob-tag">教える側が1番伸びる</span>
        </div>
        <button type="button" className="ob-msg" onClick={open} aria-label={`${t.name}（${t.profile}）の質問：${t.q}`}>
          {avatar(40)}
          <span className="ob-q">{t.q}</span>
        </button>
      </div>
      {list.length > 1 && (
        <div className="ob-pager">
          {list.map((j, n) => (
            <button
              key={j}
              type="button"
              className={"ob-pg" + (n === pos % list.length ? " on" : "")}
              aria-label={`${talks[j].name}の質問`}
              aria-current={n === pos % list.length}
              onClick={() => setPos(n)}
            />
          ))}
        </div>
      )}
      <form
        className="ob-form"
        onSubmit={(e) => {
          e.preventDefault();
          open();
        }}
      >
        <input
          className="ob-in"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="先生として答える…"
          aria-label="先生の答え"
          maxLength={1000}
        />
        <button type="submit" className="ob-send" aria-label="おしえて英語で答える">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12 20 4l-6 16-2.5-6.5z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
        </button>
      </form>
    </aside>
  );
}
