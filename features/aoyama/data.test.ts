import { describe, expect, it } from "vitest";

import { getJoinCopy, joinHref, parseDoor } from "@/features/aoyama/data";

describe("getJoinCopy", () => {
  it("3月までは、入学前の仮入会の文言", () => {
    expect(getJoinCopy("2027-03-31").ctaMain).toBe("入学前から Discord に参加する");
  });

  it("4月1日からは、体験会の文言", () => {
    expect(getJoinCopy("2027-04-01").ctaMain).toBe("Discord に参加して、体験会へ");
    expect(getJoinCopy("2027-05-10").joinTitle).toBe("Discord に参加して、体験会へ。");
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
