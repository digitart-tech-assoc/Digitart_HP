import { describe, expect, it } from "vitest";

import { getHeroNotice, getPickupItems, isOnDisplay } from "@/features/home/displayPeriod";

describe("isOnDisplay", () => {
  it("期限がなければ常に表示する", () => {
    expect(isOnDisplay({}, "2099-12-31")).toBe(true);
  });

  it("期限の日までは表示する", () => {
    expect(isOnDisplay({ until: "2026-10-11" }, "2026-10-10")).toBe(true);
    expect(isOnDisplay({ until: "2026-10-11" }, "2026-10-11")).toBe(true);
  });

  it("期限の翌日からは表示しない", () => {
    expect(isOnDisplay({ until: "2026-10-11" }, "2026-10-12")).toBe(false);
  });
});

// 告知の内容は変わるので、実際のデータに対しては「期限切れのものが残らない」ことだけを確かめる
describe("getHeroNotice / getPickupItems", () => {
  const farFuture = "9999-12-31";

  it("期限を過ぎたお知らせは出さない", () => {
    const notice = getHeroNotice(farFuture);
    expect(notice === null || notice.until === undefined).toBe(true);
  });

  it("期限を過ぎたトピックスを除き、期限のないものは残す", () => {
    const items = getPickupItems(farFuture);
    expect(items.every((item) => item.until === undefined)).toBe(true);
    expect(items.length).toBeGreaterThan(0);
  });
});
