import type { NextConfig } from "next";

const CANONICAL_HOST = "manavillage.online";

// ブラウザーに伝える守り方(セキュリティヘッダー)。
// スクリプトとスタイルは自分のサイトのものだけ。Next.js がページに埋め込む小さなスクリプトのため 'unsafe-inline' は残す。
// 外から読むのは、おしえて英語のヒント動画(YouTube の埋め込み)だけ。ほかのサイトの中にこのサイトを表示させない
const isDev = process.env.NODE_ENV !== "production";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  // ルートレイアウトが言語ごとに2つ((ja) と (en))あるため、全体の 404 は app/global-not-found.tsx で出す
  experimental: { globalNotFound: true },
  // 記事の Markdown は実行時に読み込むため、サーバー関数に同梱する(web/content/<記事チーム>/articles。planning などは同梱しない)
  outputFileTracingIncludes: {
    "/**": ["./content/*/articles/**/*"],
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // 別ホスト名でのアクセスは正規のドメインへ寄せる（検索評価の分散を防ぐ）
  async redirects() {
    return ["www.manavillage.online", "manavillage.vercel.app"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: `https://${CANONICAL_HOST}/:path*`,
      permanent: true,
    }));
  },
};

export default nextConfig;
