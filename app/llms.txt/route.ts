import { getAllArticles } from "@/features/news/articles";
import { getInternalNavLinks, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";
import { FAQ_SECTIONS } from "@/lib/faq";

// ビルド時に一度だけ生成する
export const dynamic = "force-static";

/**
 * /llms.txt を生成する。AI がサイトの概要と主なページを短く読み取れるようにするためのテキスト（https://llmstxt.org/ の形式）。
 * 中身はよくある質問・ナビゲーションの定義・記事から作るので、ページや記事を直せばここも追従する
 */
export function GET() {
  const pages = getInternalNavLinks()
    .filter(({ href }) => href !== "/")
    .map(({ href, label }) => `- [${label}](${SITE_URL}${href})`);

  // AI が記事の中身を開かずに選べるよう、公開日と概要を添える。概要の改行は 1 行のリストが崩れないよう空白にする
  const articles = getAllArticles().map(({ slug, title, date, excerpt }) => {
    const note = excerpt ? `${date}｜${excerpt.replace(/\s+/g, " ").trim()}` : date;
    return `- [${title}](${SITE_URL}/news/${slug}): ${note}`;
  });

  const faqs = FAQ_SECTIONS.flatMap((section) => [
    `### ${section.title}`,
    "",
    ...section.items.flatMap((item) => [`**${item.q}**`, "", item.a, ""]),
  ]);

  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "## 主なページ",
    "",
    ...pages,
    "",
    "## 記事",
    "",
    ...articles,
    "",
    "## よくある質問",
    "",
    ...faqs,
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
