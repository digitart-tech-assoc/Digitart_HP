/** 年間の実績を、1 週・1 か月・1 日あたりのペースに換算するときの単位 */
export type PaceUnit = "week" | "month" | "day";

const PERIODS: Record<PaceUnit, { divisor: number; prefix: string; digits: number }> = {
  week: { divisor: 52, prefix: "週", digits: 1 },
  month: { divisor: 12, prefix: "月", digits: 1 },
  // 1 日あたりは数十〜数百件になるので、小数まで出すと桁が多く読みにくい
  day: { divisor: 365, prefix: "1日", digits: 0 },
};

/** 年間の実績から「週1.0回」「1日113件」のようなペースの表記を作る */
export function formatPace(yearlyTotal: number, unit: PaceUnit, counter: string): string {
  const { divisor, prefix, digits } = PERIODS[unit];
  const value = (yearlyTotal / divisor).toLocaleString("ja-JP", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${prefix}${value}${counter}`;
}

/** ペースの換算式の説明（注記用）。例: 「54回÷52週」 */
export function describePace(yearlyTotal: number, unit: PaceUnit, counter: string): string {
  const { divisor } = PERIODS[unit];
  const label = { week: "週", month: "か月", day: "日" }[unit];
  return `${yearlyTotal.toLocaleString("ja-JP")}${counter}÷${divisor}${label}`;
}

type SemiDonut = {
  /** 中心（半円の弦の中点） */
  cx: number;
  cy: number;
  outerRadius: number;
  innerRadius: number;
};

const round = (n: number) => Math.round(n * 10) / 10;

/**
 * 上半分の半円ドーナツグラフの各区間の path を、左端から時計回りに作る。
 * 構成比は端数処理で合計が 100 にならないことがあるため、合計で割って半円をちょうど埋める。
 */
export function semiDonutPaths(values: number[], { cx, cy, outerRadius, innerRadius }: SemiDonut) {
  const total = values.reduce((sum, v) => sum + v, 0);
  const point = (radius: number, angle: number) =>
    `${round(cx + radius * Math.cos(angle))} ${round(cy + radius * Math.sin(angle))}`;

  let start = Math.PI;
  return values.map((value) => {
    const end = start + (Math.PI * value) / total;
    // 半円の一部なので、どの区間も 180 度を超えない（large-arc-flag は常に 0）
    const d = [
      `M${point(outerRadius, start)}`,
      `A${outerRadius} ${outerRadius} 0 0 1 ${point(outerRadius, end)}`,
      `L${point(innerRadius, end)}`,
      `A${innerRadius} ${innerRadius} 0 0 0 ${point(innerRadius, start)}`,
      "Z",
    ].join("");
    start = end;
    return d;
  });
}
