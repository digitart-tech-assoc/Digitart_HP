import { describe, expect, it } from "vitest";

import { buildArticleJsonLd } from "@/features/news/articleJsonLd";
import type { ArticleSummary } from "@/features/news/schema";
import { ORGANIZATION_ID, SITE_URL } from "@/lib/constants";

function article(fields: Partial<ArticleSummary> = {}): ArticleSummary {
  return {
    slug: "2026-03-01-sample",
    title: "サンプル記事",
    date: "2026-03-01",
    category: "column",
    ...fields,
  };
}

describe("buildArticleJsonLd", () => {
  it("記事の URL・タイトル・概要・公開日・発行元を入れる", () => {
    const jsonLd = buildArticleJsonLd(article({ excerpt: "概要" }));

    expect(jsonLd).toMatchObject({
      "@type": "BlogPosting",
      url: `${SITE_URL}/news/2026-03-01-sample`,
      mainEntityOfPage: `${SITE_URL}/news/2026-03-01-sample`,
      headline: "サンプル記事",
      description: "概要",
      datePublished: "2026-03-01",
      publisher: { "@id": ORGANIZATION_ID },
      articleSection: "コラム",
    });
  });

  it("更新日は updated、なければ公開日にする", () => {
    expect(buildArticleJsonLd(article({ updated: "2026-04-10" })).dateModified).toBe("2026-04-10");
    expect(buildArticleJsonLd(article()).dateModified).toBe("2026-03-01");
  });

  it("個人の author は Person、団体名義と author なしは団体を著者にする", () => {
    expect(buildArticleJsonLd(article({ author: "くろむ" })).author).toEqual({
      "@type": "Person",
      name: "くろむ",
    });
    expect(buildArticleJsonLd(article({ author: "Digitart 幹部" })).author).toEqual({
      "@id": ORGANIZATION_ID,
    });
    expect(buildArticleJsonLd(article()).author).toEqual({ "@id": ORGANIZATION_ID });
  });

  it("画像はサイトの絶対 URL にし、なければ OGP 画像を使う", () => {
    expect(buildArticleJsonLd(article({ image: "/images/articles/a.png" })).image).toEqual([
      `${SITE_URL}/images/articles/a.png`,
    ]);
    expect(buildArticleJsonLd(article()).image).toEqual([`${SITE_URL}/images/digitart_OGP.jpg`]);
  });

  it("概要がない記事には description を入れない", () => {
    expect(buildArticleJsonLd(article())).not.toHaveProperty("description");
  });
});
