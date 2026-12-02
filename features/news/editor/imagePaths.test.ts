import { describe, expect, it } from "vitest";

import { findUnloadableImageSrcs, isLoadableImageSrc } from "@/features/news/editor/imagePaths";

describe("isLoadableImageSrc", () => {
  it.each([
    "/images/articles/2026-12-01/a.png",
    "https://example.com/a.png",
    "http://example.com/a.png",
  ])("%s は読み込める", (src) => {
    expect(isLoadableImageSrc(src)).toBe(true);
  });

  it.each([
    "images/01-icl.png",
    "./images/a.png",
    "../images/a.png",
    "a.png",
    "data:image/png;base64,AAAA",
    "blob:https://www.digitart.jp/abc",
  ])("%s は表示できないため読み込めない", (src) => {
    expect(isLoadableImageSrc(src)).toBe(false);
  });
});

describe("findUnloadableImageSrcs", () => {
  it("Markdown の画像記法から表示できない src だけを返す", () => {
    const content = [
      "![相対](images/01-icl.png)",
      "![ドット](./images/02-scaling.png)",
      '![親](../images/03.png "タイトル")',
      "![データURL](data:image/png;base64,AAAA)",
      "![絶対](/images/ok.png)",
      "![外部](https://example.com/ok.png)",
    ].join("\n\n");
    expect(findUnloadableImageSrcs(content)).toEqual([
      "images/01-icl.png",
      "./images/02-scaling.png",
      "../images/03.png",
      "data:image/png;base64,AAAA",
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

  it("閉じていないバッククォートが別段落にあっても、間の画像は検出する", () => {
    const content = [
      "前の段落に ` がある",
      "",
      "![相対](images/a.png)",
      "",
      "後の段落に ` がある",
    ].join("\n");
    expect(findUnloadableImageSrcs(content)).toEqual(["images/a.png"]);
  });

  it("リンク（! のない記法）と空の src は対象にしない", () => {
    expect(findUnloadableImageSrcs('[リンク](docs/a.md) ![空]() <img src="">')).toEqual([]);
  });
});
