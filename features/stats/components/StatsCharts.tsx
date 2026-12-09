import { formatPace, semiDonutPaths } from "@/features/stats/chart";
import { PlayOnView } from "@/features/stats/components/PlayOnView";
import { ACTIVITY_ROWS, FACULTIES, GRADES, MEMBER_GROWTH } from "@/features/stats/data";

/** 棒グラフの最も長い棒の、グラフの高さに対する割合（%）。上に数値を置く余白を残す */
const MAX_BAR_HEIGHT = 80;

/** 設立時と現在のメンバー数を比べる 2 本の棒グラフ */
export function MemberGrowthChart() {
  const { founded, current } = MEMBER_GROWTH;
  const ratio = Math.round(current.count / founded.count);
  const bars = [
    { ...founded, isCurrent: false },
    { ...current, isCurrent: true },
  ];

  return (
    <PlayOnView>
      <div
        role="img"
        aria-label={`メンバー数の比較。${founded.label}は${founded.count}名、${current.label}時点は${current.count}名で約${ratio}倍`}
        className="flex flex-col gap-3"
      >
        <div className="relative grid h-72 grid-cols-2 gap-10 border-b-[1.5px] border-slate-900 px-6 md:h-95 md:gap-14 md:px-10">
          {bars.map((bar) => (
            <div key={bar.label} className="flex h-full flex-col items-center justify-end gap-2.5">
              <p
                className={`font-bold ${bar.isCurrent ? "text-[1.75rem] text-slate-900" : "text-[1.375rem] text-gray-600"}`}
              >
                {bar.count}
                <span className={bar.isCurrent ? "text-base" : "text-sm"}>名</span>
              </p>
              <div
                className={`play-grow w-full origin-bottom rounded-t-md ${bar.isCurrent ? "bg-brand-800" : "bg-slate-400"}`}
                style={{ height: `${(bar.count / current.count) * MAX_BAR_HEIGHT}%` }}
              />
            </div>
          ))}
          <p className="absolute top-6 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 font-bold text-white md:top-10">
            ×{ratio}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-10 px-6 text-center text-sm md:gap-14 md:px-10">
          <p className="text-gray-600">{founded.label}</p>
          <p className="font-bold text-slate-900">{current.label}</p>
        </div>
      </div>
    </PlayOnView>
  );
}

/** 活動量（年間の実績と、週・月・日あたりのペース）の表 */
export function ActivityTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-120 border-collapse border-t-[1.5px] border-slate-900">
        <thead>
          <tr className="text-xs text-gray-600">
            <th scope="col" className="py-3 text-left font-medium">
              指標
            </th>
            <th scope="col" className="py-3 text-right font-medium">
              実績
            </th>
            <th scope="col" className="py-3 pl-6 text-left font-medium md:pl-10">
              ペース
            </th>
            <th scope="col" className="py-3 text-right font-medium">
              期間
            </th>
          </tr>
        </thead>
        <tbody>
          {ACTIVITY_ROWS.map((row) => (
            <tr key={row.label} className="border-b border-gray-200">
              <th scope="row" className="py-5 text-left font-medium md:py-6 md:text-base">
                {row.label}
              </th>
              <td className="py-5 text-right text-2xl font-bold whitespace-nowrap md:py-6 md:text-[2rem]">
                {row.value.toLocaleString("ja-JP")}
                <span className="ml-1 text-sm font-medium">
                  {row.counter}
                  {row.per}
                </span>
              </td>
              <td
                className={`py-5 pl-6 text-left font-bold whitespace-nowrap md:py-6 md:pl-10 md:text-lg ${row.pace ? "text-brand-800" : "text-gray-600"}`}
              >
                {row.pace ? `≒ ${formatPace(row.value, row.pace, row.counter)}` : "—"}
              </td>
              <td className="py-5 text-right text-[13px] text-gray-600 md:py-6">{row.period}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const DONUT = { cx: 270, cy: 270, outerRadius: 266, innerRadius: 150 };

/**
 * 所属学部の構成比の半円ドーナツグラフと凡例。
 * 学部名はグラフの外に引き出さず、下の凡例のカードに数値と一緒に書く（スマホでも文字が小さくならないように）
 */
export function FacultyChart() {
  const paths = semiDonutPaths(
    FACULTIES.items.map((item) => item.pct),
    DONUT,
  );
  const summary = FACULTIES.items.map((item) => `${item.label}${item.pct}%`).join("、");

  return (
    <div className="flex flex-col items-center gap-10 md:gap-12">
      <svg
        viewBox="0 0 540 276"
        role="img"
        aria-labelledby="faculty-chart-title faculty-chart-desc"
        className="w-full max-w-xl"
      >
        {/* React 19 は <title> の子に文字列 1 つだけを期待する。複数の子にすると、サーバーとブラウザの描画が食い違う */}
        <title id="faculty-chart-title">{`所属学部の構成（${FACULTIES.asOf}時点）`}</title>
        <desc id="faculty-chart-desc">{`${summary}。`}</desc>
        {paths.map((d, i) => (
          <path
            key={FACULTIES.items[i].label}
            d={d}
            fill={FACULTIES.items[i].color}
            className="stroke-white"
            strokeWidth={4}
            strokeLinejoin="round"
          />
        ))}
        <text
          x={DONUT.cx}
          y={232}
          textAnchor="middle"
          className="fill-slate-900 text-[56px] font-bold"
        >
          {MEMBER_GROWTH.current.count}
        </text>
        <text x={DONUT.cx} y={264} textAnchor="middle" className="fill-slate-700 text-base">
          名のメンバー
        </text>
      </svg>
      <ul
        className="grid w-full grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4"
        aria-label="所属学部の構成比"
      >
        {FACULTIES.items.map((item) => (
          <li
            key={item.label}
            className="flex flex-col justify-between gap-2 rounded-2xl border border-gray-300 px-4 py-4 md:px-5.5 md:py-5"
          >
            <span className="flex items-start gap-2.5 text-sm leading-normal font-bold md:text-[15px]">
              <span
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 rounded"
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </span>
            <span className="text-3xl leading-none font-bold text-slate-900 md:text-[2.5rem]">
              {item.pct}
              <span className="ml-0.5 text-base md:text-lg">%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 学年の構成比の棒グラフ。highlight の学年を濃くし、その合計を括弧で示す */
export function GradeChart() {
  const highlighted = GRADES.items.filter((item) => item.highlight);
  const highlightedTotal = highlighted.reduce((sum, item) => sum + item.pct, 0);
  const max = Math.max(...GRADES.items.map((item) => item.pct));
  const summary = GRADES.items.map((item) => `${item.label}${item.pct}%`).join("、");
  const span = `span ${highlighted.length} / span ${highlighted.length}`;

  return (
    <PlayOnView>
      <div
        role="img"
        aria-label={`学年の分布：${summary}。${highlighted.map((item) => item.label).join("と")}の合計は${highlightedTotal}%`}
        className="grid grid-cols-5 gap-x-2 gap-y-3 md:gap-x-3"
      >
        {/* 先頭から highlight の学年が並んでいる前提で、その列の上に括弧を置く */}
        <div className="flex flex-col items-center gap-1.5" style={{ gridColumn: span }}>
          <span className="rounded-full bg-slate-900 px-3.5 py-1.5 text-sm font-bold text-white">
            合計 {highlightedTotal}%
          </span>
          <span className="h-2.5 w-full rounded-t border-[1.5px] border-b-0 border-slate-900" />
        </div>
        <div className="col-span-5 grid h-60 grid-cols-5 gap-x-2 border-b-[1.5px] border-slate-900 md:h-75 md:gap-x-3">
          {GRADES.items.map((item) => (
            <div key={item.label} className="flex h-full flex-col items-center justify-end gap-2.5">
              <span
                className={`text-lg font-bold md:text-[1.375rem] ${item.highlight ? "text-slate-900" : "text-gray-600"}`}
              >
                {item.pct}
                <span className="text-[13px]">%</span>
              </span>
              <div
                className={`play-grow w-[62%] origin-bottom rounded-t-md ${item.highlight ? "bg-brand-800" : "bg-slate-400"}`}
                style={{ height: `${(item.pct / max) * MAX_BAR_HEIGHT}%` }}
              />
            </div>
          ))}
        </div>
        {GRADES.items.map((item) => (
          <p key={item.label} className="text-center text-sm text-gray-600">
            {item.label}
          </p>
        ))}
      </div>
    </PlayOnView>
  );
}
