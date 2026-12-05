import "server-only";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { dayKey } from "@/lib/oshiete/config";
import { clientIp, underLimits } from "@/lib/oshiete/server";

// ログイン・登録・パスワード再設定の回数の上限(1日あたり。数えるのは oshiete_rate テーブル。1週間で消える)。
// Supabase にも上限はあるが、ログインはサイトのサーバーから送るので、Supabase からは訪問者の IP が見えない。
// そのため、ここで訪問者の IP とメールアドレスごとに数える。メールアドレスはそのまま残さず、ハッシュにする
export const AUTH_LIMITS = {
  loginFailPerEmail: 10, // 同じメールアドレスへのログイン失敗
  loginFailPerIp: 30, // 同じ IP からのログイン失敗
  signupPerIp: 5,
  resetPerIp: 5,
  resetPerEmail: 3,
};

const emailKey = (email: string) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 32);

async function failKeys(email: string) {
  return [
    { key: `login-fail-email:${emailKey(email)}`, limit: AUTH_LIMITS.loginFailPerEmail },
    { key: `login-fail-ip:${await clientIp()}`, limit: AUTH_LIMITS.loginFailPerIp },
  ];
}

// ログインを試してよいか(失敗の回数が上限に届いていないか)。数えられなかったときは止めない
export async function loginAllowed(email: string) {
  const keys = await failKeys(email);
  const { data, error } = await createAdminClient()
    .from("oshiete_rate")
    .select("key, count")
    .eq("day", dayKey())
    .in("key", keys.map((k) => k.key));
  if (error) {
    console.error("[auth limits]", error.message);
    return true;
  }
  return keys.every((k) => (data?.find((r) => r.key === k.key)?.count ?? 0) < k.limit);
}

// ログインに失敗した回数を1つ数える
export async function recordLoginFailure(email: string) {
  await underLimits(await failKeys(email));
}

export async function signupAllowed() {
  return underLimits([{ key: `signup-ip:${await clientIp()}`, limit: AUTH_LIMITS.signupPerIp }]);
}

export async function resetAllowed(email: string) {
  return underLimits([
    { key: `reset-ip:${await clientIp()}`, limit: AUTH_LIMITS.resetPerIp },
    { key: `reset-email:${emailKey(email)}`, limit: AUTH_LIMITS.resetPerEmail },
  ]);
}
