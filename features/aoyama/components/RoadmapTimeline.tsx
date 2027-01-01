"use client";

import { useTokyoToday } from "@/features/aoyama/components/useTokyoToday";
import { getRoadmapPosition, ROADMAP } from "@/features/aoyama/data";

/**
 * 青山での1年目の流れ。閲覧した日にあたる項目に「いまここ」を付け、終わった項目は説明を畳む。
 * 日付で表示が変わるので、クライアントで描画する（useTokyoToday）
 */
export function RoadmapTimeline({ builtOn }: { builtOn: string }) {
  const today = useTokyoToday(builtOn);
  const now = getRoadmapPosition(today);

  return (
    <div className="relative lg:mt-9">
      {/* 時間の流れを表す線。スマホ幅では縦、PC 幅では横 */}
      <span
        aria-hidden="true"
        className="absolute top-2 bottom-2 left-[8px] w-0.5 bg-gradient-to-b from-brand-logo to-brand-200 lg:right-0 lg:bottom-auto lg:left-[9px] lg:h-0.5 lg:w-auto lg:bg-gradient-to-r"
      />
      <ol className="relative grid gap-7 lg:grid-cols-6 lg:gap-6">
        {ROADMAP.map((step, i) => {
          const isPast = i < now.index;
          const isNow = i === now.index;
          return (
            <li
              key={step.when}
              aria-current={isNow ? "step" : undefined}
              className="relative flex flex-col gap-1.5 pl-9 lg:gap-2.5 lg:pt-[34px] lg:pl-0"
            >
              <span
                aria-hidden="true"
                className={`absolute top-0.5 left-0 size-[18px] rotate-45 rounded-md shadow-[0_0_0_6px_var(--color-aoyama-ground)] lg:top-0 ${
                  isPast
                    ? "bg-brand-300"
                    : i === ROADMAP.length - 1
                      ? "bg-brand-800"
                      : "bg-brand-logo"
                }`}
              />
              {isNow && (
                <span className="mb-1 inline-flex self-start rounded-full bg-slate-900 px-2.5 py-[3px] text-xs font-bold whitespace-nowrap text-white lg:absolute lg:-top-10 lg:-left-1.5 lg:mb-0 lg:py-1">
                  いまここ・{now.label}
                </span>
              )}
              <p className="flex items-baseline gap-2.5 lg:flex-col lg:gap-2.5">
                <span className="text-xl font-bold text-brand-800 lg:text-[22px]">{step.when}</span>
                <span className="text-[12.5px] font-bold text-brand-800">{step.tag}</span>
              </p>
              <span className="text-base leading-normal font-black text-slate-900 lg:text-[17px]">
                {step.title}
              </span>
              {/* 終わった項目は、タイトルだけを残して流れを短く見せる */}
              {!isPast && (
                <span className="text-[13.5px] leading-[1.8] text-slate-600">{step.desc}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
