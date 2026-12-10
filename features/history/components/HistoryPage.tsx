import Link from "next/link";

import { JoinUsSection } from "@/components/sections/JoinUsSection";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { CURRENT_PERIOD, MEMBER_COUNT, periodLabel, TIMELINE } from "@/features/history/data";

export function HistoryPage() {
  const firstYear = TIMELINE[0].year;

  return (
    // 背景の大きな年号が画面の端からはみ出すため、横方向だけ切る（overflow-hidden はスクロールコンテナを作り、JoinUsSection の reveal が効かなくなるので clip にする）
    <div className="overflow-x-clip bg-white pt-20 [word-break:auto-phrase]">
      {/* Hero */}
      <section className="px-6 pt-6 md:pt-10">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="パンくずリスト" className="text-[13px] text-gray-500">
            <ol className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <li>
                <Link href="/" className="hover:text-brand-700">
                  ホーム
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/about" className="hover:text-brand-700">
                  Digitart について
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">団体の歩み</li>
            </ol>
          </nav>

          <div className="flex flex-col gap-6 pt-8 pb-8 md:pt-16 md:pb-10">
            <SectionLabel>History　団体の歩み</SectionLabel>
            <h1 className="text-[2rem] leading-[1.4] font-bold text-slate-900 motion-safe:animate-rise md:text-[3.25rem]">
              {MEMBER_COUNT.founded}名の勉強会から、
              <br />
              {MEMBER_COUNT.current}名のサークルへ。
            </h1>
            <p className="max-w-3xl text-[15px] leading-[1.9] text-slate-600 md:text-[17px] md:leading-[1.95]">
              {firstYear}年から{CURRENT_PERIOD.year}年まで。{TIMELINE.length}
              年分の出来事を、1年ずつ振り返ります。
            </p>
          </div>

          {/* 年号は装飾。読み上げでは上の文で伝わるので隠す。折り返さないので、各画面幅の本文の幅に収まる大きさにする（1行で文字の大きさの約7倍の幅になる） */}
          <p
            aria-hidden="true"
            className="font-mono text-[2.25rem] leading-none font-medium tracking-[-0.04em] whitespace-nowrap sm:text-[5rem] md:text-[6rem] lg:text-[8rem] xl:text-[9.375rem]"
          >
            <span className="text-slate-900">{firstYear}</span>
            <span className="text-slate-500"> → </span>
            <span className="text-brand-800">{CURRENT_PERIOD.year}</span>
          </p>
        </div>
      </section>

      {/* Timeline */}
      <section className="px-6 pt-10 pb-20 md:pt-16 md:pb-30">
        <ol className="mx-auto max-w-6xl border-b border-slate-200">
          {TIMELINE.map((item, i) => {
            // 左右を交互に入れ替え、文と写真の高さをずらして並べる
            const textFirst = i % 2 === 0;
            return (
              <li
                key={item.period}
                className="relative grid items-center gap-8 border-t border-slate-200 py-12 md:grid-cols-2 md:gap-16 md:py-18"
              >
                <p
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-6 font-mono text-[7.5rem] leading-none font-medium tracking-[-0.04em] text-brand-50 select-none md:text-[13.75rem] ${textFirst ? "-left-2" : "-right-2"}`}
                >
                  {item.year}
                </p>

                <div
                  className={`relative flex flex-col gap-3.5 pt-16 ${textFirst ? "md:order-1 md:pt-30" : "md:order-2 md:pt-0"}`}
                >
                  <p className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                    <span className="font-mono text-[2rem] font-medium text-brand-800 md:text-[2.5rem]">
                      {item.year}
                    </span>
                    <span className="font-mono text-sm text-slate-600">{periodLabel(item)}</span>
                  </p>
                  <h2 className="text-2xl leading-[1.45] font-bold text-slate-900 md:text-[2rem]">
                    {item.title}
                  </h2>
                  <p className="text-[15px] leading-[1.9] text-slate-600 md:text-base">
                    {item.desc}
                  </p>
                </div>

                <div
                  className={`relative overflow-hidden rounded-2xl border-[5px] border-white shadow-xl transition-transform duration-400 hover:scale-[1.03] hover:rotate-0 ${textFirst ? "rotate-2 md:order-2" : "-rotate-2 md:order-1 md:mt-30"}`}
                >
                  <ImageWithFallback
                    src={item.image}
                    alt={item.imageAlt}
                    className={`h-56 w-full md:h-80 ${item.imageFit === "contain" ? "border border-slate-200 bg-white object-contain" : "object-cover"}`}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* いまの期 */}
      <section className="px-6 pb-24 md:pb-36">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 text-center">
          <p
            aria-hidden="true"
            className="font-mono text-[6rem] leading-none font-medium tracking-[-0.04em] text-brand-800 sm:text-[9rem] lg:text-[13.75rem]"
          >
            {CURRENT_PERIOD.year}
          </p>
          <p className="font-mono text-sm text-slate-600">{periodLabel(CURRENT_PERIOD)}</p>
          <h2 className="text-[1.75rem] leading-[1.45] font-bold text-slate-900 md:text-[2.5rem]">
            第{CURRENT_PERIOD.period}期は、ここから。
          </h2>
          <p className="text-[15px] leading-[1.9] text-slate-600 md:text-base">
            {MEMBER_COUNT.founded}名で始まったサークルは、{MEMBER_COUNT.currentAsOf}時点で
            {MEMBER_COUNT.current}名に。次の出来事は、いま入る人と一緒につくります。
          </p>
        </div>
      </section>

      <JoinUsSection />
    </div>
  );
}
