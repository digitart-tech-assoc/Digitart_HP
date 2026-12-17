import { describe, expect, it } from "vitest";

import {
  ctaHref,
  getPhaseCopy,
  getRoadmapPosition,
  getYearsSinceFounded,
  joinHref,
  parseDoor,
} from "@/features/aoyama/data";

describe("getPhaseCopy", () => {
  it("3月までは、入学前の仮入会に案内する", () => {
    const copy = getPhaseCopy("2027-03-31");
    expect(copy.cta.main).toBe("仮入会する");
    expect(ctaHref(copy.cta, "hero")).toBe("/join?from=hero");
  });

  it("4月1日からは、体験会の日程に案内する", () => {
    const copy = getPhaseCopy("2027-04-01");
    expect(copy.cta.main).toBe("体験会の日程を見る");
    expect(ctaHref(copy.cta, "hero")).toBe("/about/events?from=hero");
  });
});

describe("getRoadmapPosition", () => {
  it("3月までは、最初の「入学前」", () => {
    expect(getRoadmapPosition("2026-12-14")).toEqual({ index: 0, label: "入学前" });
    expect(getRoadmapPosition("2027-03-31")).toEqual({ index: 0, label: "入学前" });
  });

  it("4月からは、月に合わせて進む", () => {
    expect(getRoadmapPosition("2027-04-01")).toEqual({ index: 1, label: "2027年4月" });
    expect(getRoadmapPosition("2027-05-31").index).toBe(2);
    expect(getRoadmapPosition("2027-07-01").index).toBe(3);
    expect(getRoadmapPosition("2027-09-30").index).toBe(4);
    expect(getRoadmapPosition("2027-11-03")).toEqual({ index: 5, label: "2027年11月" });
  });

  it("2028年以降は、最後の項目に留める", () => {
    expect(getRoadmapPosition("2028-02-01")).toEqual({ index: 5, label: "2028年2月" });
  });
});

describe("getYearsSinceFounded", () => {
  it("設立からの経過年数を返し、年が明けると1つ増える", () => {
    expect(getYearsSinceFounded("2026-12-31")).toBe(7);
    expect(getYearsSinceFounded("2027-01-01")).toBe(8);
  });
});

describe("parseDoor", () => {
  it("#for-<所属> から所属を読む", () => {
    expect(parseDoor("", "#for-bunkei")).toBe("bunkei");
    expect(parseDoor("", "#for-gakkan")).toBe("gakkan");
  });

  it("?door= から所属を読む", () => {
    expect(parseDoor("?door=bunkei", "")).toBe("bunkei");
  });

  it("# と ?door= の両方があるときは、ページ内のリンクで付く # を優先する", () => {
    expect(parseDoor("?door=gakkan", "#for-bunkei")).toBe("bunkei");
  });

  it("知らない値・ほかのアンカーは無視する", () => {
    expect(parseDoor("?door=rikei", "#senpai")).toBeUndefined();
    expect(parseDoor("", "#for-you")).toBeUndefined();
  });
});

describe("joinHref", () => {
  it("どこから来たかを from に付ける", () => {
    expect(joinHref("hero")).toBe("/join?from=hero");
  });

  it("所属があれば aff に付ける", () => {
    expect(joinHref("door", "gakkan")).toBe("/join?aff=gakkan&from=door");
    expect(joinHref("join", "other")).toBe("/join?aff=other&from=join");
  });
});
