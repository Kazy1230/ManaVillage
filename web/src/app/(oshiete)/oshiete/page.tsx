import type { Metadata } from "next";
import OshieteApp from "@/components/oshiete/OshieteLoader";
import { getViewer } from "@/lib/auth";
import { dayKey } from "@/lib/oshiete/config";
import { supabaseStore } from "@/lib/oshiete/guard";
import { freshState, normalizeState } from "@/lib/oshiete/state";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: { absolute: "おしえて英語 | まなビレッジ" }, alternates: { canonical: "/oshiete" } };

export default async function Page() {
  const viewer = await getViewer();
  let saved = null;
  if (viewer) {
    const supabase = await createClient();
    const { data, error } = await supabase.from("oshiete_progress").select("state").eq("user_id", viewer.id).maybeSingle();
    if (error) console.error("[oshiete load]", error.message);
    saved = normalizeState(data?.state);
    // 解決ずみと今日の数は、サーバーの記録に合わせる(ブラウザに保存された値は書きかえられるので、表示もサーバーを正とする)。
    // 保存がまだなく、記録もない人(体験版のあとに初めてログインした人)は、そのまま(ブラウザの体験版を引きつぐ)
    const day = dayKey();
    const rec = await supabaseStore.load(viewer.id, day);
    if (rec && (saved || rec.solved.size > 0)) {
      saved = { ...(saved ?? freshState()), done: Object.fromEntries([...rec.solved].map((k) => [k, true])), day, dayCount: rec.today };
    }
  }
  return (
    <OshieteApp
      viewer={viewer ? { nickname: viewer.nickname } : null}
      saved={saved}
      devTools={process.env.NODE_ENV !== "production"}
    />
  );
}
