import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { getCampusSources } from "@/features/aoyama/illustrations";

describe("getCampusSources", () => {
  const { wide, narrow } = getCampusSources();

  it("PC 用とスマホ用で別のファイルを返し、内容のハッシュを付ける", () => {
    expect(wide).toMatch(/^\/images\/aoyama-initiative\/campus-wide\.svg\?v=[0-9a-f]{8}$/);
    expect(narrow).toMatch(/^\/images\/aoyama-initiative\/campus\.svg\?v=[0-9a-f]{8}$/);
  });

  // aoyamaHero.css はこれらのクラス・id で要素を動かすため、SVG を作り直したときに欠けていると演出が動かない
  it.each([wide, narrow])("%s に、演出で動かす要素がそろっている", (src) => {
    const file = path.join(process.cwd(), "public", src.split("?")[0]);
    const svg = fs.readFileSync(file, "utf8");
    for (const name of [
      'class="cb"',
      'class="campus-building"',
      'class="ring"',
      'class="centerpulse"',
      'id="iso-shadows"',
    ]) {
      expect(svg).toContain(name);
    }
  });
});
