import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { extractStandaloneUrls } from "@/components/markdown/linkPreview";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { IFRAME_ALLOW } from "@/components/markdown/sanitizeSchema";

function render(content: string, variant?: "article" | "document") {
  return renderToStaticMarkup(<MarkdownRenderer content={content} variant={variant} />);
}

describe("MarkdownRenderer のサニタイズ", () => {
  it("script と style は中身ごと描画しない", () => {
    const html = render("本文\n\n<script>alert(1)</script>\n\n<style>body{display:none}</style>");

    expect(html).toContain("本文");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("alert(1)");
    expect(html).not.toContain("<style");
    expect(html).not.toContain("display:none");
  });

  it("イベントハンドラーと style 属性は取り除く", () => {
    const html = render('<img src="/images/a.png" onerror="alert(1)" style="position:fixed">');

    expect(html).toContain('src="/images/a.png"');
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("position:fixed");
  });

  it("javascript: のリンクは href を付けない", () => {
    const html = render('[リンク](javascript:alert(1))\n\n<a href="javascript:alert(2)">HTML</a>');

    expect(html).toContain("リンク");
    expect(html).not.toContain("javascript:");
  });

  it("許可した URL の iframe だけを描画し、allow は固定の値にする", () => {
    const html = render(
      [
        '<iframe src="https://open.spotify.com/embed/track/abc" allow="camera; geolocation"></iframe>',
        '<iframe src="https://www.youtube.com/embed/_VRyQ2zrrik" width="315" height="504"></iframe>',
        '<iframe src="https://example.com/embed/"></iframe>',
        // 接頭辞が一致するように見せかけた別のホスト
        '<iframe src="https://open.spotify.com.example.com/embed/"></iframe>',
        '<iframe src="https://www.youtube.com.example.com/embed/video"></iframe>',
      ].join("\n\n"),
    );

    expect(html.match(/<iframe/g)).toHaveLength(2);
    expect(html).toContain('src="https://open.spotify.com/embed/track/abc"');
    expect(html).toContain('src="https://www.youtube.com/embed/_VRyQ2zrrik"');
    expect(html).toContain('width="315"');
    expect(html).toContain('height="504"');
    expect(html).toContain(`allow="${IFRAME_ALLOW}"`);
    expect(html).not.toContain("camera");
    expect(html).not.toContain("example.com");
  });

  it("id には接頭辞を付け、ページ内リンクの飛び先もそれに合わせる", () => {
    const html = render('<p id="title">段落</p>\n\n[上へ](#title)');

    expect(html).toContain('id="user-content-title"');
    expect(html).toContain('href="#user-content-title"');
  });
});

describe("MarkdownRenderer の見出し", () => {
  it("記事では、本文の # を h2 から始まるレベルに詰めて出力する", () => {
    const html = render("# 大見出し\n\n### 小見出し");

    expect(html).not.toContain("<h1");
    expect(html).toMatch(/<h2[^>]*>大見出し<\/h2>/);
    expect(html).toMatch(/<h3[^>]*>.*小見出し<\/h3>/);
    expect(html).not.toContain("data-heading-level");
  });

  it("記事の HTML から見出しのレベルを指定できない", () => {
    const html = render('<h3 data-heading-level="1">見出し</h3>');

    expect(html).not.toContain("<h1");
    expect(html).toMatch(/<h2[^>]*>.*見出し<\/h2>/);
  });

  it("文書では、Markdown のレベルのまま出力する", () => {
    const html = render("# 規約\n\n#### 第 1 条", "document");

    expect(html).toMatch(/<h1[^>]*>規約<\/h1>/);
    expect(html).toMatch(/<h4[^>]*>第 1 条<\/h4>/);
  });
});

describe("MarkdownRenderer の画像", () => {
  // lazy でない img には React が画像のプリロードを出力し、記事ページの先読みで画像まで読み込まれるため
  it("1 枚目も含めて、すべての画像を lazy で読み込み、プリロードを出力しない", () => {
    const html = render("![1 枚目](/images/a.png)\n\n![2 枚目](/images/b.png)");

    const images = html.match(/<img [^>]*>/g) ?? [];
    expect(images).toHaveLength(2);
    for (const img of images) {
      expect(img).toContain('loading="lazy"');
      expect(img).toContain('decoding="async"');
    }
    expect(html).not.toContain('rel="preload"');
  });

  it("記事の HTML で loading を指定しても lazy のままになる", () => {
    const html = render('<img src="/images/a.png" alt="画像" loading="eager">');

    expect(html).toContain('loading="lazy"');
    expect(html).not.toContain("eager");
  });
});

describe("MarkdownRenderer のリンクカード", () => {
  const url = "https://example.com/post";
  const linkPreviews = {
    [url]: {
      title: "リンク先のタイトル",
      description: "説明",
      image: "https://example.com/og.png",
    },
  };

  function renderWithPreviews(content: string) {
    return renderToStaticMarkup(<MarkdownRenderer content={content} linkPreviews={linkPreviews} />);
  }

  it("URL だけの段落は、情報があればカードにする", () => {
    const html = renderWithPreviews(`前の段落\n\n${url}\n\n<${url}>`);

    expect(html).toContain("my-6");

    expect(html.match(/リンク先のタイトル/g)).toHaveLength(2);
    expect(html).toContain('src="https://example.com/og.png"');
    expect(html).toContain("example.com</span>");
    expect(html).not.toMatch(/<p[^>]*><a/);
  });

  it("日本語を含む URL も、取り出した URL と同じキーでカードにする", () => {
    const content = "https://ja.wikipedia.org/wiki/日本\n\n<https://日本語.jp/>";
    const previews = Object.fromEntries(
      extractStandaloneUrls(content).map((key, index) => [
        key,
        { title: `日本語のページ${index}` },
      ]),
    );
    const html = renderToStaticMarkup(
      <MarkdownRenderer content={content} linkPreviews={previews} />,
    );

    expect(html).toContain("日本語のページ0");
    expect(html).toContain("日本語のページ1");
    expect(html).not.toMatch(/<p[^>]*><a/);
  });

  it("文字を付けたリンク・文章の中のリンク・情報のない URL はカードにしない", () => {
    const html = renderWithPreviews(
      `[参考](${url})\n\n詳しくは ${url} へ\n\nhttps://example.com/unknown`,
    );

    expect(html).not.toContain("リンク先のタイトル");
    expect(html.match(/<p/g)).toHaveLength(3);
  });

  it("箇条書き（詰めたもの・間を空けたもの・番号付き）と引用の中の URL だけの項目もカードにする", () => {
    const tight = renderWithPreviews(`- ${url}\n- 文章の項目`);
    const loose = renderWithPreviews(`1. ${url}\n\n2. 文章の項目`);
    const quote = renderWithPreviews(`> ${url}`);

    // 詰めた箇条書きは、項目（li）の中にカードを置く
    expect(tight).toMatch(/<li[^>]*><a[^>]*>.*リンク先のタイトル/);
    expect(tight).toContain("文章の項目");
    expect(loose).toContain("リンク先のタイトル");
    expect(quote).toMatch(/<blockquote[^>]*>[\s\S]*リンク先のタイトル[\s\S]*<\/blockquote>/);
    // 入れ子の中では余白を小さくし、引用の斜体を打ち消す
    expect(quote).toContain("my-3");
    expect(quote).toContain("not-italic");
    for (const html of [tight, loose, quote]) {
      expect(html).not.toContain("data-link-card");
    }
  });

  it("箇条書き・引用の中でも、文章の中の URL や文字を付けたリンクはカードにしない", () => {
    const html = renderWithPreviews(`- 参考: ${url}\n- [参考](${url})\n\n> 詳しくは ${url} へ`);

    expect(html).not.toContain("リンク先のタイトル");
  });

  it("記事の HTML からカードの印を付けられない", () => {
    const html = renderWithPreviews(
      `<p data-link-card="${url}">本文</p>\n\n- <p data-link-card="${url}">項目</p>`,
    );

    expect(html).not.toContain("リンク先のタイトル");
    expect(html).not.toContain("data-link-card");
  });
});

describe("MarkdownRenderer の X 投稿埋め込み", () => {
  it("OGP 情報があっても、単独の X 投稿 URL は公式ウィジェットで表示する", () => {
    const url = "https://x.com/claudeai/status/2132534213522149429";
    const html = renderToStaticMarkup(
      <MarkdownRenderer content={url} linkPreviews={{ [url]: { title: "X OGP のタイトル" } }} />,
    );

    expect(html).toContain('class="twitter-tweet"');
    expect(html).toContain('href="https://x.com/i/status/2132534213522149429"');
    expect(html).toContain("X で投稿を表示");
    expect(html).not.toContain("X OGP のタイトル");
  });

  it("ウィジェットを読み込めないときの投稿へのリンクは、本文のリンクと同じ見た目にする", () => {
    const html = render("https://x.com/claudeai/status/2132534213522149429");

    // Tailwind の preflight で色と下線が消えないよう、本文のリンクのクラスを付ける
    expect(html).toMatch(
      /<a href="https:\/\/x\.com\/i\/status\/2132534213522149429" class="(?=[^"]*\btext-brand-700\b)(?=[^"]*\bunderline\b)/,
    );
  });

  it("文字付きの X リンクは埋め込みに変換しない", () => {
    const html = render("[Claudeの投稿](https://x.com/claudeai/status/2132534213522149429)");

    expect(html).not.toContain("twitter-tweet");
    expect(html).toContain("Claudeの投稿");
  });
});
