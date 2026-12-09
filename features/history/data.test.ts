import { describe, expect, it } from "vitest";

import { CURRENT_PERIOD, periodLabel, TIMELINE } from "@/features/history/data";

describe("periodLabel", () => {
  it("期と、年度をまたぐ2つの年を並べる", () => {
    expect(periodLabel({ period: 1, year: 2019 })).toBe("第1期　2019–2020");
  });
});

describe("TIMELINE", () => {
  it("期が1から順に、1年ずつ並んでいる", () => {
    TIMELINE.forEach((item, i) => {
      expect(item.period).toBe(i + 1);
      expect(item.year).toBe(TIMELINE[0].year + i);
    });
  });

  it("いまの期は、最後の期の次になる", () => {
    const last = TIMELINE[TIMELINE.length - 1];
    expect(CURRENT_PERIOD).toEqual({ period: last.period + 1, year: last.year + 1 });
  });
});
