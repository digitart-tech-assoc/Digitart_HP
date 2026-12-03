import { Metadata } from "next";

import { SITE_NAME, SITE_DESCRIPTION, SITE_URL } from "./constants";

/** サイト内のパス（/images/... など）を、外部から参照できる絶対 URL にする。すでに http(s) の URL ならそのまま返す */
export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

type CustomMetadataProps = {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  /**
   * ページのパス（/about など）。canonical と og:url に使う。
   * 省略できるようにすると、書き忘れたページの canonical がトップページを指し、そのページが検索結果から消えるため必須にしている
   */
  path: string;
};

export function getCustomMetadata({
  title,
  description,
  keywords = [],
  image,
  path,
}: CustomMetadataProps): Metadata {
  const pageTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const pageDescription = description || SITE_DESCRIPTION;
  const pageUrl = `${SITE_URL}${path}`;
  const imageUrl = toAbsoluteUrl(image || "/images/digitart_OGP.jpg");

  return {
    // pageTitle にはサイト名を付けてあるので、ルートレイアウトの title.template（"%s | サイト名"）を適用させない
    title: { absolute: pageTitle },
    description: pageDescription,
    keywords: keywords.length > 0 ? keywords : undefined,
    // URL の表記ゆれ（末尾のスラッシュ・クエリ・apex ドメインなど）で評価が分散しないよう、正規の URL を明示する
    alternates: { canonical: pageUrl },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: pageUrl,
      siteName: SITE_NAME,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
      locale: "ja_JP",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [imageUrl],
    },
  };
}
