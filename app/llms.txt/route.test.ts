import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/llms.txt/route";
import { getAllArticles } from "@/features/news/articles";
import type { ArticleSummary } from "@/features/news/schema";
import { SITE_URL } from "@/lib/constants";

// 記事の追加で結果が変わらないよう、記事の一覧をテスト用の値にする
vi.mock("@/features/news/articles", () => ({ getAllArticles: vi.fn() }));

function article(slug: string, fields: Partial<ArticleSummary> = {}): ArticleSummary {
  return {
    slug,
    title: `タイトル ${slug}`,
    date: slug.slice(0, 10),
    category: "notice",
    ...fields,
  };
}

async function llmsTxtWith(articles: ArticleSummary[]) {
  vi.mocked(getAllArticles).mockReturnValue(articles);
  return GET().text();
}

describe("/llms.txt", () => {
  beforeEach(() => {
    vi.mocked(getAllArticles).mockReset();
  });

  it("記事を、URL・公開日・概要付きで渡された順に並べる", async () => {
    const body = await llmsTxtWith([
      article("2026-12-02-b", { category: "column", excerpt: "概要B" }),
      article("2026-03-01-a", { excerpt: "概要A" }),
    ]);

    const lines = body.split("\n");
    const b = lines.indexOf(
      `- [タイトル 2026-12-02-b](${SITE_URL}/news/2026-12-02-b): 2026-12-02｜概要B`,
    );
    const a = lines.indexOf(
      `- [タイトル 2026-03-01-a](${SITE_URL}/news/2026-03-01-a): 2026-03-01｜概要A`,
    );
    expect(b).toBeGreaterThan(lines.indexOf("## 記事"));
    expect(a).toBeGreaterThan(b);
  });

  it("概要の改行は空白にし、概要がない記事は公開日だけにする", async () => {
    const body = await llmsTxtWith([
      article("2026-03-01-a", { excerpt: "1行目\n2行目" }),
      article("2026-02-01-b"),
    ]);

    expect(body).toContain(`(${SITE_URL}/news/2026-03-01-a): 2026-03-01｜1行目 2行目\n`);
    expect(body).toContain(`(${SITE_URL}/news/2026-02-01-b): 2026-02-01\n`);
  });
});
