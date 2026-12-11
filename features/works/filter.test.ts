import { describe, expect, it } from "vitest";

import { type Work, WORKS } from "@/features/works/data";
import { filterWorks, workFilterOptions, workVerb } from "@/features/works/filter";

const sample: Work[] = [
  { title: "A", desc: "", kind: "game", url: "https://example.com/a", image: "/a.png" },
  { title: "B", desc: "", kind: "web", url: "https://example.com/b", image: "/b.png" },
  { title: "C", desc: "", kind: "game", url: "https://example.com/c", image: "/c.png" },
];

describe("filterWorks", () => {
  it("all のときは、すべての作品を元の順番で返す", () => {
    expect(filterWorks(sample, "all").map((w) => w.title)).toEqual(["A", "B", "C"]);
  });

  it("種類を選ぶと、その種類の作品だけを元の順番で返す", () => {
    expect(filterWorks(sample, "game").map((w) => w.title)).toEqual(["A", "C"]);
    expect(filterWorks(sample, "web").map((w) => w.title)).toEqual(["B"]);
  });
});

describe("workFilterOptions", () => {
  it("すべて・ゲーム・Webアプリの順に、それぞれの作品数を数える", () => {
    expect(workFilterOptions(sample)).toEqual([
      { id: "all", label: "すべて", count: 3 },
      { id: "game", label: "ゲーム", count: 2 },
      { id: "web", label: "Webアプリ", count: 1 },
    ]);
  });
});

describe("workVerb", () => {
  it("ゲームは「遊ぶ」、Webアプリは「使ってみる」", () => {
    expect(workVerb("game")).toBe("遊ぶ");
    expect(workVerb("web")).toBe("使ってみる");
  });
});

describe("WORKS", () => {
  it("作品名が重複していない（一覧の key に使うため）", () => {
    const titles = WORKS.map((w) => w.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("「ピックアップ作品」に載せる作品がちょうど3つある", () => {
    expect(WORKS.filter((w) => w.pickup)).toHaveLength(3);
  });

  it("公開ページはすべて https の外部リンク", () => {
    for (const work of WORKS) expect(work.url).toMatch(/^https:\/\//);
  });
});
