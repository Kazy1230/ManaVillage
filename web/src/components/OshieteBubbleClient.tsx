"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { OSHIETE_LOCAL_KEY, TRIAL } from "@/lib/oshiete/config";
import { sectionOfPath } from "@/lib/sections";

export type BubbleTalk = { name: string; profile: string; color: string; av: string; q: string };

// 小さくしたかどうかは、ブラウザのタブを閉じるまで覚えておく(ページを移るたびに開き直さない)
const MIN_KEY = "oshiete-bubble-min";

// 次に答える質問(おしえて英語のアプリと同じく、まだ解決していない最初のトーク)。
// 体験版の3トークを終えた、ログインしていない人には出さない
function nextTalk(count: number, loggedIn: boolean): number {
  let done: Record<string, boolean> = {};
  try {
    const raw = localStorage.getItem(OSHIETE_LOCAL_KEY);
    if (raw) done = (JSON.parse(raw) as { done?: Record<string, boolean> }).done ?? {};
  } catch {}
  if (!loggedIn && Object.values(done).filter(Boolean).length >= TRIAL) return -1;
  for (let k = 0; k < count; k++) if (!done[k]) return k;
  return -1;
}

export default function OshieteBubbleClient({ talks, loggedIn }: { talks: BubbleTalk[]; loggedIn: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const show = sectionOfPath(pathname) === "english";
  const [k, setK] = useState(-1);
  const [min, setMin] = useState(false);
  const [draft, setDraft] = useState("");

  // ブラウザに残っている進み具合と、小さくしたかどうかを読む(画面に出したあと)
  useEffect(() => {
    if (!show) return;
    const id = requestAnimationFrame(() => {
      setK(nextTalk(talks.length, loggedIn));
      try {
        setMin(sessionStorage.getItem(MIN_KEY) === "1");
      } catch {}
    });
    return () => cancelAnimationFrame(id);
  }, [show, talks.length, loggedIn]);

  if (!show || k < 0) return null;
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
    <aside className="ob" aria-label="おしえて英語">
      <button type="button" className="ob-x" aria-label="小さくする" onClick={() => minimize(true)}>×</button>
      <div className="ob-head">
        <span className="ob-app">おしえて英語</span>
        <span className="ob-who">{t.name}<small>{t.profile}</small></span>
      </div>
      <button type="button" className="ob-msg" onClick={open}>
        {avatar(40)}
        <span className="ob-q">{t.q}</span>
      </button>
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
          placeholder="先生の答えを書く…"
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
