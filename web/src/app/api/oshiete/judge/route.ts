// 先生の答えを判定する(AI は DeepSeek。使えないときは言葉の簡易判定)
import { getViewer } from "@/lib/auth";
import { DAILY, JUDGE_LIMITS, TRIAL, dayKey } from "@/lib/oshiete/config";
import { supabaseStore } from "@/lib/oshiete/guard";
import { checkBefore, isFinalSolve, recordSolved } from "@/lib/oshiete/guard-logic";
import { judgePrompt, keywordJudge, parseVerdict, type JudgeResponse } from "@/lib/oshiete/judge";
import { checkQuote } from "@/lib/oshiete/quote-thanks";
import { anonId, askDeepSeek, clientIp, underLimits } from "@/lib/oshiete/server";
import type { Stage } from "@/lib/oshiete/state";
import { TALKS } from "@/lib/oshiete/talks";

const MAX_TEXT = 1000;

export async function POST(request: Request) {
  let body: { i?: unknown; stage?: unknown; text?: unknown; teacher?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const i = Number(body.i);
  const t = Number.isInteger(i) ? TALKS[i] : undefined;
  const stage: Stage = body.stage === "mistake" ? "mistake" : "q";
  const text = typeof body.text === "string" ? body.text.trim().slice(0, MAX_TEXT) : "";
  const teacher = Array.isArray(body.teacher) ? body.teacher.filter((x): x is string => typeof x === "string").slice(-10).map((x) => x.slice(0, MAX_TEXT)) : [];
  if (!t || !text || (stage === "mistake" && !t.mistake)) return Response.json({ error: "bad request" }, { status: 400 });

  const viewer = await getViewer();
  // ログインしていない人は、体験版の3トークだけ
  if (!viewer && i >= TRIAL) return Response.json({ error: "login required" }, { status: 403 });

  // ログインした人は、サーバーの記録で「今日この質問に答えてよいか」を調べる(ブラウザの進み具合は信用しない。AI を呼ぶ前に止める)
  const today = dayKey();
  if (viewer) {
    const gate = await checkBefore(supabaseStore, viewer.id, i, today, TALKS.length, DAILY);
    if (!gate.ok) return Response.json({ error: "closed", reason: gate.reason }, { status: 403 });
  }
  // 返事を返す。解決が確定するときは、サーバーに記録する(記録できなかったら、解決にしない)
  const respond = async (res: JudgeResponse): Promise<Response> => {
    if (viewer && res.result === "solved" && isFinalSolve(!!t.mistake, stage)) {
      const rec = await recordSolved(supabaseStore, viewer.id, i, today);
      if (!rec.ok) return Response.json({ error: "closed", reason: rec.reason }, { status: 403 });
    }
    return Response.json(res);
  };

  const fallback = (note: string): Promise<Response> => respond({ ...keywordJudge(t, stage, text), note });

  const ip = await clientIp();
  const who = viewer ? { key: `user:${viewer.id}`, limit: JUDGE_LIMITS.user } : { key: `anon:${await anonId()}`, limit: JUDGE_LIMITS.anon };
  if (!(await underLimits([{ key: `ip:${ip}`, limit: JUDGE_LIMITS.ip }, who]))) {
    return fallback("今日のAI判定の回数が上限に達したので、言葉で簡易判定しました");
  }

  try {
    const lines = teacher.length ? teacher : [text];
    const raw = await askDeepSeek(judgePrompt(t, stage, text, lines));
    const verdict = parseVerdict(raw, stage);
    if (verdict) {
      // 引用(quote)は、解決が確定するときだけ。先生が実際に送った言葉に入っているものだけ使う(だめなら固定のお礼)
      const quote = verdict.result === "solved" && isFinalSolve(!!t.mistake, stage) ? checkQuote((raw as { quote?: unknown }).quote, lines) : undefined;
      return respond({ ...verdict, ...(quote ? { quote } : {}) } satisfies JudgeResponse);
    }
    return fallback("AIの判定がうまく読めなかったので、言葉で簡易判定しました");
  } catch (e) {
    console.error("[oshiete judge]", e instanceof Error ? e.message : e);
    return fallback("AIの判定が使えなかったので、言葉で簡易判定しました");
  }
}
