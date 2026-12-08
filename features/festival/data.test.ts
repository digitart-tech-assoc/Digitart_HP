import { describe, expect, it } from "vitest";

import { isFestivalOver } from "@/features/festival/data";

describe("isFestivalOver", () => {
  const festival = {
    days: [
      { date: "2026-10-10", open: "10:00", close: "17:00" },
      { date: "2026-10-11", open: "10:00", close: "15:30" },
    ],
  };

  it("開催前と開催中は終わっていない", () => {
    expect(isFestivalOver(festival, "2026-10-09")).toBe(false);
    expect(isFestivalOver(festival, "2026-10-10")).toBe(false);
  });

  it("最終日の当日は終わっていない", () => {
    expect(isFestivalOver(festival, "2026-10-11")).toBe(false);
  });

  it("最終日の翌日からは終わっている", () => {
    expect(isFestivalOver(festival, "2026-10-12")).toBe(true);
  });
});
