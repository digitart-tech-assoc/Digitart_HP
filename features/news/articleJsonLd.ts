import { ARTICLE_CATEGORIES, type ArticleSummary } from "@/features/news/schema";
import { ORGANIZATION_ID, SITE_URL } from "@/lib/constants";
import { toAbsoluteUrl } from "@/lib/metadata";

/** 団体として書いた記事の author。この名前と author のない記事は、著者を個人ではなく団体にする */
const ORGANIZATION_AUTHOR_NAMES = new Set(["Digitart 幹部"]);

/** 記事にサムネイルがないときの画像（OGP と同じ） */
const DEFAULT_IMAGE = "/images/digitart_OGP.jpg";

/**
 * 記事の構造化データ（BlogPosting）を作る。
 * 検索エンジンや AI が、記事の著者・公開日・更新日を読み取り、団体（Organization）の記事だと結び付けられるようにする。
 * author はハンドルネームのまま Person にする（frontmatter には本名を書かない運用のため）
 */
export function buildArticleJsonLd(article: ArticleSummary): Record<string, unknown> {
  const url = `${SITE_URL}/news/${article.slug}`;
  const author =
    article.author && !ORGANIZATION_AUTHOR_NAMES.has(article.author)
      ? { "@type": "Person", name: article.author }
      : { "@id": ORGANIZATION_ID };

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: article.title,
    ...(article.excerpt ? { description: article.excerpt } : {}),
    image: [toAbsoluteUrl(article.image || DEFAULT_IMAGE)],
    datePublished: article.date,
    dateModified: article.updated ?? article.date,
    author,
    publisher: { "@id": ORGANIZATION_ID },
    articleSection: ARTICLE_CATEGORIES[article.category].label,
    inLanguage: "ja",
  };
}
