// ログインした人の進み具合を保存する(本人の行だけ。RLS で守る)
import { getViewer } from "@/lib/auth";
import { DAILY, TRIAL, dayKey } from "@/lib/oshiete/config";
import { supabaseStore } from "@/lib/oshiete/guard";
import { adoptTrial } from "@/lib/oshiete/guard-logic";
import { normalizeState } from "@/lib/oshiete/state";
import { createClient } from "@/lib/supabase/server";

// 小さなチャット(英語のページの右下)が、最新の進み具合を読むための口。本人の行だけ(RLS)
export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "login required" }, { status: 401 });
  const supabase = await createClient();
  const { data, error } = await supabase.from("oshiete_progress").select("state").eq("user_id", viewer.id).maybeSingle();
  if (error) {
    console.error("[oshiete state get]", error.message);
    return Response.json({ error: "load failed" }, { status: 500 });
  }
  return Response.json({ state: normalizeState(data?.state) }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "login required" }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 250_000) return Response.json({ error: "too large" }, { status: 413 });
  let state;
  try {
    state = normalizeState(JSON.parse(raw));
  } catch {
    state = null;
  }
  if (!state) return Response.json({ error: "bad request" }, { status: 400 });

  // 体験版のあとに初めてログインした人だけ、体験版の分(先頭の数問)をサーバーの記録に引きつぐ。
  // ブラウザが送ってくる done はここ以外では判定の根拠にしない(表示用)
  const claimed = Object.keys(state.done).filter((k) => state.done[k]).map(Number);
  if (claimed.some((k) => k < TRIAL)) await adoptTrial(supabaseStore, viewer.id, claimed, dayKey(), TRIAL, DAILY);

  const supabase = await createClient();
  const { error } = await supabase
    .from("oshiete_progress")
    .upsert({ user_id: viewer.id, state, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) {
    console.error("[oshiete state]", error.message);
    return Response.json({ error: "save failed" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
