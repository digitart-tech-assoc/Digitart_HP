import { describe, expect, it } from "vitest";

import { findUnloadableImageSrcs, isLoadableImageSrc } from "@/features/news/editor/imagePaths";

describe("isLoadableImageSrc", () => {
  it.each([
    "/images/articles/2026-12-01/a.png",
    "https://example.com/a.png",
    "http://example.com/a.png",
    "data:image/png;base64,AAAA",
    "blob:https://www.digitart.jp/abc",
  ])("%s は読み込める", (src) => {
    expect(isLoadableImageSrc(src)).toBe(true);
  });

  it.each(["images/01-icl.png", "./images/a.png", "../images/a.png", "a.png"])(
    "%s は相対パスなので読み込めない",
    (src) => {
      expect(isLoadableImageSrc(src)).toBe(false);
    },
  );
});

describe("findUnloadableImageSrcs", () => {
  it("Markdown の画像記法から相対パスだけを返す", () => {
    const content = [
      "![相対](images/01-icl.png)",
      "![ドット](./images/02-scaling.png)",
      '![親](../images/03.png "タイトル")',
      "![絶対](/images/ok.png)",
      "![外部](https://example.com/ok.png)",
    ].join("\n\n");
    expect(findUnloadableImageSrcs(content)).toEqual([
      "images/01-icl.png",
      "./images/02-scaling.png",
      "../images/03.png",
    ]);
  });

  it("HTML の img タグと、<> で囲んだ src も対象にする", () => {
    const content = `<img src="images/a.png" alt="a">\n<img alt='b' src='/images/b.png'>\n![c](<images/c d.png>)`;
    expect(findUnloadableImageSrcs(content)).toEqual(["images/c d.png", "images/a.png"]);
  });

  it("代替テキストに ] を含む画像も検出する", () => {
    expect(findUnloadableImageSrcs("![a\\]b](images/a.png)")).toEqual(["images/a.png"]);
  });

  it("同じ src は 1 つにまとめる", () => {
    expect(findUnloadableImageSrcs("![a](a.png) ![b](a.png)")).toEqual(["a.png"]);
  });

  it("コードブロックとインラインコードの中は対象にしない", () => {
    const content = ["```md", "![例](images/example.png)", "```", "", "`![例](b.png)`"].join("\n");
    expect(findUnloadableImageSrcs(content)).toEqual([]);
  });

  it("リンク（! のない記法）と空の src は対象にしない", () => {
    expect(findUnloadableImageSrcs('[リンク](docs/a.md) ![空]() <img src="">')).toEqual([]);
  });
});
