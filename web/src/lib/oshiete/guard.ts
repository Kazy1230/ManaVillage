import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Recorded, ServerRecord, Store } from "@/lib/oshiete/guard-logic";
import { DAILY } from "@/lib/oshiete/config";

// サーバーの記録(oshiete_solved)の読み書き。サーバーだけが秘密鍵で触る(ブラウザからは読めも書けもしない)。
// 表や関数がまだない・DB につながらないときは null を返す(呼び出し側は止めずに通し、ログだけ残す)
export const supabaseStore: Store = {
  async load(userId, day) {
    const { data, error } = await createAdminClient().from("oshiete_solved").select("talk_index, solved_day").eq("user_id", userId);
    if (error) {
      console.error("[oshiete guard load]", error.message);
      return null;
    }
    return toRecord(data ?? [], day);
  },
  async record(userId, index, day) {
    const { data, error } = await createAdminClient().rpc("oshiete_record_solved", { p_user: userId, p_index: index, p_day: day, p_limit: DAILY });
    if (error) {
      console.error("[oshiete guard record]", error.message);
      return null;
    }
    return data === "ok" || data === "already" || data === "limit" ? (data as Recorded) : null;
  },
};

type Row = { talk_index: number; solved_day: string };
export function toRecord(rows: Row[], day: string): ServerRecord {
  return { solved: new Set(rows.map((r) => r.talk_index)), today: rows.filter((r) => r.solved_day === day).length };
}

// 朝のメール用:たくさんの人の記録をまとめて読む(1回に返る行の上限があるので、人を小分けにする)。読めなかったら null
export async function loadMany(userIds: string[], day: string): Promise<Map<string, ServerRecord> | null> {
  const admin = createAdminClient();
  const out = new Map<string, ServerRecord>();
  for (let from = 0; from < userIds.length; from += 20) {
    const ids = userIds.slice(from, from + 20);
    const { data, error } = await admin.from("oshiete_solved").select("user_id, talk_index, solved_day").in("user_id", ids).limit(5000);
    if (error) {
      console.error("[oshiete guard loadMany]", error.message);
      return null;
    }
    const by = new Map<string, Row[]>();
    for (const r of (data ?? []) as (Row & { user_id: string })[]) by.set(r.user_id, [...(by.get(r.user_id) ?? []), r]);
    for (const id of ids) out.set(id, toRecord(by.get(id) ?? [], day));
  }
  return out;
}
