import { Geist, Geist_Mono, Noto_Sans_JP } from "next/font/google";

import { INTRO_SEEN_SCRIPT } from "@/features/home/introSeen";
import { SITE_NAME, SITE_DESCRIPTION, SITE_URL } from "@/lib/constants";

import type { Metadata } from "next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * 和文のフォント。欧文は Geist のまま、Geist にない文字（日本語）だけをこのフォントで表示する（globals.css の --font-sans）。
 * OS ごとのフォント（游ゴシック・ヒラギノなど）だと、環境によって混植のバランスや太さが変わるため、そろえる。
 * 太さは 400〜900 をすべて使っているので、可変フォントで読み込む。
 * 日本語は next/font の subsets にないため先読みはせず（preload: false）、使う文字の分だけ読み込まれる（unicode-range）
 */
const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  preload: false,
  display: "swap",
});

/**
 * トップページのタイトル。「青学 サークル」などで探している人に、何の団体か分かるようにする。
 * 検索結果では全角30字ほどで省略されるため、狙う語（青学・青山学院大学・サークル）を団体名より前に置く
 */
const HOME_TITLE = `青学（青山学院大学）の技術系サークル｜${SITE_NAME}`;

export const metadata: Metadata = {
  title: {
    default: HOME_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "青学",
    "青山学院大学",
    "サークル",
    "プログラミング",
    "ゲーム",
    "ゲーム開発",
    "AI",
    "人工知能",
    "SI",
    "生成AI",
    "機械学習",
    "LLM",
    "テクノロジー",
    "学生団体",
    "Digitart",
  ],
  openGraph: {
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: `${SITE_URL}/images/digitart_OGP.jpg`,
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    images: [`${SITE_URL}/images/digitart_OGP.jpg`],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // トップページのイントロを表示済みかどうかを、描画前のスクリプトで <html> に付けるため、属性の不一致の警告を抑える
    <html lang="ja" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SEEN_SCRIPT }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoSansJp.variable} flex min-h-screen flex-col bg-white font-sans text-slate-900 antialiased selection:bg-brand-100`}
      >
        {children}
        {/* Cloudflare Web Analytics */}
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "ec137f383473422da320b985a577919c"}'
        ></script>
      </body>
    </html>
  );
}
