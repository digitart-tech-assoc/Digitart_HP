import { describe, expect, it } from "vitest";

import { extractStandaloneUrls, standaloneLinkOf } from "@/components/markdown/linkPreview";

import type { Element, ElementContent } from "hast";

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
