import { describe, expect, it } from "vitest";

import {
  extractStandaloneUrls,
  normalizeUrl,
  rehypeMarkXPostEmbeds,
  standaloneLinkOf,
  xPostUrlOf,
} from "@/components/markdown/linkPreview";

import type { Element, ElementContent, Root } from "hast";

function paragraph(...children: ElementContent[]): Element {
  return { type: "element", tagName: "p", properties: {}, children };
}

function link(href: string, text: string): Element {
  return {
    type: "element",
    tagName: "a",
    properties: { href },
    children: [{ type: "text", value: text }],
  };
}

describe("normalizeUrl", () => {
  it("日本語のパスはパーセントエンコードに、日本語のドメインは punycode にそろえる", () => {
    expect(normalizeUrl("https://ja.wikipedia.org/wiki/日本")).toBe(
      "https://ja.wikipedia.org/wiki/%E6%97%A5%E6%9C%AC",
    );
    expect(normalizeUrl("https://ja.wikipedia.org/wiki/%E6%97%A5%E6%9C%AC")).toBe(
      "https://ja.wikipedia.org/wiki/%E6%97%A5%E6%9C%AC",
    );
    expect(normalizeUrl("https://日本語.jp/")).toBe("https://xn--wgv71a119e.jp/");
    expect(normalizeUrl("https://%E6%97%A5%E6%9C%AC%E8%AA%9E.jp/")).toBe(
      "https://xn--wgv71a119e.jp/",
    );
  });

  it("http・https 以外や、URL として読めないものは undefined", () => {
    expect(normalizeUrl("www.example.com")).toBeUndefined();
    expect(normalizeUrl("javascript:alert(1)")).toBeUndefined();
    expect(normalizeUrl("https://exa mple.com/")).toBeUndefined();
  });
});

describe("standaloneLinkOf", () => {
  it("URL の自動リンクだけの段落なら URL を返す", () => {
    const url = "https://example.com/a";
    expect(standaloneLinkOf(paragraph(link(url, url)))).toBe(url);
    expect(
      standaloneLinkOf(
        paragraph({ type: "text", value: "\n" }, link(url, url), { type: "text", value: " " }),
      ),
    ).toBe(url);
  });

  it("href だけがエンコードされた日本語を含む URL も、正規化した URL を返す", () => {
    expect(
      standaloneLinkOf(
        paragraph(
          link(
            "https://ja.wikipedia.org/wiki/%E6%97%A5%E6%9C%AC",
            "https://ja.wikipedia.org/wiki/日本",
          ),
        ),
      ),
    ).toBe("https://ja.wikipedia.org/wiki/%E6%97%A5%E6%9C%AC");
    expect(
      standaloneLinkOf(
        paragraph(link("https://%E6%97%A5%E6%9C%AC%E8%AA%9E.jp/", "https://日本語.jp/")),
      ),
    ).toBe("https://xn--wgv71a119e.jp/");
  });

  it("文字を付けたリンク・文章の中のリンク・http(s) 以外はカードにしない", () => {
    const url = "https://example.com/a";
    expect(standaloneLinkOf(paragraph(link(url, "参考資料")))).toBeUndefined();
    expect(
      standaloneLinkOf(paragraph({ type: "text", value: "詳しくは " }, link(url, url))),
    ).toBeUndefined();
    expect(standaloneLinkOf(paragraph(link("/join", "/join")))).toBeUndefined();
    expect(standaloneLinkOf(paragraph())).toBeUndefined();
    expect(standaloneLinkOf(undefined)).toBeUndefined();
  });
});

describe("xPostUrlOf", () => {
  it("URL だけの X 投稿リンクを公式ウィジェット用 URL に正規化する", () => {
    const url = "https://x.com/claudeai/status/2132534213522149429";
    expect(xPostUrlOf(paragraph(link(url, url)))).toBe(
      "https://x.com/i/status/2132534213522149429",
    );
    const oldDomainUrl = "https://twitter.com/claudeai/status/2132534213522149429?ref_src=twsrc";
    expect(xPostUrlOf(paragraph(link(oldDomainUrl, oldDomainUrl)))).toBe(
      "https://x.com/i/status/2132534213522149429",
    );
  });

  it("通常リンク・投稿以外のURL・別ホストは埋め込まない", () => {
    const post = "https://x.com/claudeai/status/2132534213522149429";
    expect(xPostUrlOf(paragraph(link(post, "Claudeの投稿")))).toBeUndefined();
    expect(xPostUrlOf(paragraph(link("https://x.com/claudeai", "https://x.com/claudeai")))).toBe(
      undefined,
    );
    const lookalike = "https://x.com.example.com/claudeai/status/2132534213522149429";
    expect(xPostUrlOf(paragraph(link(lookalike, lookalike)))).toBeUndefined();
    const nonstandardPort = "https://x.com:444/claudeai/status/2132534213522149429";
    expect(xPostUrlOf(paragraph(link(nonstandardPort, nonstandardPort)))).toBeUndefined();
  });
});

describe("rehypeMarkXPostEmbeds", () => {
  it("単独の投稿リンクにだけ埋め込み用マーカーを付ける", () => {
    const url = "https://x.com/claudeai/status/2132534213522149429";
    const tree: Root = {
      type: "root",
      children: [paragraph(link(url, url)), paragraph(link(url, "Claudeの投稿"))],
    };

    rehypeMarkXPostEmbeds()(tree);

    expect(tree.children[0].type === "element" && tree.children[0].properties.dataXPostEmbed).toBe(
      "https://x.com/i/status/2132534213522149429",
    );
    expect(tree.children[1].type === "element" && tree.children[1].properties.dataXPostEmbed).toBe(
      undefined,
    );
  });
});

describe("extractStandaloneUrls", () => {
  it("URL だけを書いた行の URL を重複なく取り出す", () => {
    const markdown = [
      "本文",
      "",
      "https://example.com/a",
      "",
      "<https://example.com/b>",
      "",
      "文章の中の https://example.com/c は対象外",
      "",
      "[参考](https://example.com/d)",
      "",
      "https://example.com/a",
    ].join("\n");

    expect(extractStandaloneUrls(markdown)).toEqual([
      "https://example.com/a",
      "https://example.com/b",
    ]);
  });

  it("日本語を含む URL は正規化して取り出す", () => {
    expect(
      extractStandaloneUrls("https://ja.wikipedia.org/wiki/日本\n\n<https://日本語.jp/>"),
    ).toEqual(["https://ja.wikipedia.org/wiki/%E6%97%A5%E6%9C%AC", "https://xn--wgv71a119e.jp/"]);
  });

  it("箇条書き・引用の中の、URL だけの行も取り出す", () => {
    const markdown = [
      "- https://example.com/list",
      "* <https://example.com/star>",
      "1. https://example.com/ordered",
      "2) https://example.com/paren",
      "> https://example.com/quote",
      "> - https://example.com/quote-list",
      "  - https://example.com/nested",
      "- 参考: https://example.com/not-only-url",
    ].join("\n");

    expect(extractStandaloneUrls(markdown)).toEqual([
      "https://example.com/list",
      "https://example.com/star",
      "https://example.com/ordered",
      "https://example.com/paren",
      "https://example.com/quote",
      "https://example.com/quote-list",
      "https://example.com/nested",
    ]);
  });

  it("箇条書き・引用の中のコードブロックの URL は取り出さない", () => {
    const markdown = [
      "> ```",
      "> https://example.com/in-code",
      "> ```",
      "- ```",
      "  https://example.com/in-list-code",
      "  ```",
    ].join("\n");

    expect(extractStandaloneUrls(markdown)).toEqual([]);
  });

  it("X の投稿 URL は、ウィジェットで表示するため取り出さない", () => {
    const markdown = [
      "https://x.com/claudeai/status/2132534213522149429",
      "",
      "- <https://twitter.com/claudeai/status/2132534213522149429>",
      "",
      "https://x.com/claudeai",
      "",
      "https://example.com/after",
    ].join("\n");

    // 投稿ではない X のページはカードにするので、OGP を取りに行く
    expect(extractStandaloneUrls(markdown)).toEqual([
      "https://x.com/claudeai",
      "https://example.com/after",
    ]);
  });

  it("コードブロックの中の URL は取り出さない", () => {
    const markdown = [
      "```",
      "https://example.com/in-code",
      "~~~",
      "https://example.com/still-in-code",
      "```",
      "",
      "https://example.com/after",
    ].join("\n");

    expect(extractStandaloneUrls(markdown)).toEqual(["https://example.com/after"]);
  });
});
