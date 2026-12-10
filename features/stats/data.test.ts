import { describe, expect, it } from "vitest";

import { describePace } from "@/features/stats/chart";
import { ACTIVITY_ROWS, HIGHLIGHT_STATS, STATS_NOTES, noteRef } from "@/features/stats/data";

describe("STATS_NOTES / noteRef", () => {
  it("連番の number を持ち、noteRef が対応する番号を返す", () => {
    expect(STATS_NOTES.length).toBeGreaterThan(0);
    STATS_NOTES.forEach((note, index) => {
      expect(note.number).toBe(index + 1);
      expect(noteRef(note.key)).toBe(`（注${note.number}）`);
    });
  });

  it("HIGHLIGHT_STATS と ACTIVITY_ROWS が正しい注記番号を参照している", () => {
    expect(HIGHLIGHT_STATS.map((stat) => stat.note)).toEqual([
      `2025年度${noteRef("meetups")}`,
      `2025年度 速報値${noteRef("messages")}`,
      `2026年度 速報値${noteRef("voice")}`,
    ]);

    expect(ACTIVITY_ROWS.map((row) => row.period)).toEqual([
      `2025年度${noteRef("meetups")}`,
      `2025年度${noteRef("events")}`,
      `2025年度 速報値${noteRef("messages")}`,
      `2026年度 速報値${noteRef("voice")}`,
    ]);
  });

  it("ペースを表示する行は、すべて換算式が注記に含まれている", () => {
    const allNotesText = STATS_NOTES.map((note) => note.text).join("\n");
    for (const row of ACTIVITY_ROWS) {
      if (row.pace) {
        expect(allNotesText).toContain(describePace(row.value, row.pace, row.counter));
      }
    }
  });
});
