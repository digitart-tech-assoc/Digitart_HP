import { describe, expect, it } from "vitest";

import { describePace, formatPace, semiDonutPaths } from "@/features/stats/chart";

describe("formatPace", () => {
  it("週・月あたりは小数第1位まで表示する", () => {
    expect(formatPace(54, "week", "回")).toBe("週1.0回");
    expect(formatPace(11, "month", "件")).toBe("月0.9件");
  });

  it("1日あたりは整数に丸め、桁区切りを付ける", () => {
    expect(formatPace(41200, "day", "件")).toBe("1日113件");
    expect(formatPace(730000, "day", "件")).toBe("1日2,000件");
  });
});

describe("describePace", () => {
  it("換算式を桁区切り付きで表す", () => {
    expect(describePace(54, "week", "回")).toBe("54回÷52週");
    expect(describePace(11, "month", "件")).toBe("11件÷12か月");
    expect(describePace(41200, "day", "件")).toBe("41,200件÷365日");
  });
});

describe("semiDonutPaths", () => {
  const geometry = { cx: 100, cy: 100, outerRadius: 100, innerRadius: 50 };

  it("左端から始まり、半分の値で真上に達する", () => {
    const [first, second] = semiDonutPaths([50, 50], geometry);
    expect(first).toBe("M0 100A100 100 0 0 1 100 0L100 50A50 50 0 0 0 50 100Z");
    expect(second).toBe("M100 0A100 100 0 0 1 200 100L150 100A50 50 0 0 0 100 50Z");
  });

  it("合計が100でなくても、最後の区間は右端で終わる", () => {
    const paths = semiDonutPaths([69, 17, 8, 5], geometry);
    expect(paths).toHaveLength(4);
    expect(paths[0]).toMatch(/^M0 100A/);
    expect(paths[3]).toMatch(/A100 100 0 0 1 200 100L150 100A/);
  });
});
