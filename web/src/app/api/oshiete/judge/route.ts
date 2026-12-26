// 先生の答えを判定する(AI は DeepSeek。使えないときは言葉の簡易判定)
import { getViewer } from "@/lib/auth";
import { DAILY, JUDGE_LIMITS, TRIAL, dayKey } from "@/lib/oshiete/config";
import { supabaseStore } from "@/lib/oshiete/guard";
import { checkBefore, checkReport, isFinalSolve, recordSolved } from "@/lib/oshiete/guard-logic";
import { judgeLog, judgePrompt, keywordJudge, parseVerdict, reportTalk, type JudgeResponse } from "@/lib/oshiete/judge";
import { checkQuote } from "@/lib/oshiete/quote-thanks";
import { REPORTS } from "@/lib/oshiete/reports";
import { anonId, askDeepSeek, clientIp, underLimits } from "@/lib/oshiete/server";
import type { Stage } from "@/lib/oshiete/state";
import { PEOPLE, TALKS } from "@/lib/oshiete/talks";

const MAX_TEXT = 1000;

export async function POST(request: Request) {
  let body: { i?: unknown; stage?: unknown; text?: unknown; conv?: unknown; teacher?: unknown; report?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const i = Number(body.i);
  const t = Number.isInteger(i) ? TALKS[i] : undefined;
  const stage: Stage = body.stage === "mistake" ? "mistake" : "q";
  const text = typeof body.text === "string" ? body.text.trim().slice(0, MAX_TEXT) : "";
  // 今の答えより前の会話。conv がないのは、更新の前から開いていた画面(teacher は先生の言葉だけ。最後が今の答え)
  const before: unknown = body.conv ?? (Array.isArray(body.teacher) ? body.teacher.slice(0, -1).map((x: unknown) => ({ me: true, text: x })) : []);
  if (!t || !text || (stage === "mistake" && !t.mistake)) return Response.json({ error: "bad request" }, { status: 400 });

  const viewer = await getViewer();
  // 忘れたころの報告(B)への答え:ログインした人で、サーバーの記録でそのトークが解決ずみのときだけ受ける。解決は記録しない。
  // AI の回数の上限は、ふつうの判定と同じに数える
  const report = body.report === true ? REPORTS[i] : undefined;
  if (body.report === true) {
    if (!viewer) return Response.json({ error: "login required" }, { status: 403 });
    if (!report || stage === "mistake") return Response.json({ error: "bad request" }, { status: 400 });
    const gate = await checkReport(supabaseStore, viewer.id, i, dayKey());
    if (!gate.ok) return Response.json({ error: "closed", reason: gate.reason }, { status: 403 });
  }
  // ログインしていない人は、体験版の3トークだけ
  if (!viewer && i >= TRIAL) return Response.json({ error: "login required" }, { status: 403 });

  // ログインした人は、サーバーの記録で「今日この質問に答えてよいか」を調べる(ブラウザの進み具合は信用しない。AI を呼ぶ前に止める)
  const today = dayKey();
  if (viewer && !report) {
    const gate = await checkBefore(supabaseStore, viewer.id, i, today, TALKS.length, DAILY);
    if (!gate.ok) return Response.json({ error: "closed", reason: gate.reason }, { status: 403 });
  }
  // 返事を返す。解決が確定するときは、サーバーに記録する(記録できなかったら、解決にしない)
  const respond = async (res: JudgeResponse): Promise<Response> => {
    if (report) return Response.json(res);
    if (viewer && res.result === "solved" && isFinalSolve(!!t.mistake, stage)) {
      const rec = await recordSolved(supabaseStore, viewer.id, i, today);
      if (!rec.ok) return Response.json({ error: "closed", reason: rec.reason }, { status: 403 });
    }
    return Response.json(res);
  };

  // 報告は、報告用の質問・追い質問・言葉で判定する(簡易判定も。報告の文に入っている言葉では、○にしない)
  const judged = report ? reportTalk(t, report) : t;
  const fallback = (note: string): Promise<Response> => respond({ ...keywordJudge(judged, stage, text), note });

  const ip = await clientIp();
  const who = viewer ? { key: `user:${viewer.id}`, limit: JUDGE_LIMITS.user } : { key: `anon:${await anonId()}`, limit: JUDGE_LIMITS.anon };
  if (!(await underLimits([{ key: `ip:${ip}`, limit: JUDGE_LIMITS.ip }, who]))) {
    return fallback("今日のAI判定の回数が上限に達したので、言葉で簡易判定しました");
  }

  try {
    const log = judgeLog(judged, stage, PEOPLE[t.who], before, text);
    const raw = await askDeepSeek(judgePrompt(judged, stage, log));
    const teacher = log.filter((m) => m.me).map((m) => m.text);
    const verdict = parseVerdict(raw, stage, teacher);
    if (verdict) {
      // 引用(quote)は、解決が確定するときだけ。先生が実際に送った言葉に入っているものだけ使う(だめなら固定のお礼)
      const quote = verdict.result === "solved" && (report || isFinalSolve(!!t.mistake, stage)) ? checkQuote((raw as { quote?: unknown }).quote, teacher) : undefined;
      return respond({ ...verdict, ...(quote ? { quote } : {}) } satisfies JudgeResponse);
    }
    return fallback("AIの判定がうまく読めなかったので、言葉で簡易判定しました");
  } catch (e) {
    console.error("[oshiete judge]", e instanceof Error ? e.message : e);
    return fallback("AIの判定が使えなかったので、言葉で簡易判定しました");
  }
}
