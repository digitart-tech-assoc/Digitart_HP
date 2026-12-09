import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { JoinUsSection } from "@/components/sections/JoinUsSection";
import { ButtonLink } from "@/components/ui/Button";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { SectionLabel } from "@/components/ui/SectionLabel";
import {
  ANNUAL_EVENTS,
  FEATURED_EVENTS,
  FLOW_STEPS,
  HERO_FACTS,
  HERO_PHOTOS,
  REGULAR_ACTIVITIES,
  SCHEDULE_TERMS,
} from "@/features/events/data";

/** PC 幅で重ねて表示する3枚の写真の位置・傾き（HERO_PHOTOS と同じ順） */
const HERO_PHOTO_LAYOUT = [
  { frame: "top-0 right-0 w-[78%] rotate-2", image: "h-75" },
  { frame: "bottom-0 left-0 w-[58%] -rotate-3", image: "h-58" },
  { frame: "right-[4%] bottom-6 w-[38%] rotate-3", image: "h-42" },
];

/** 各セクションの見出しの上の「01 ／ 注目の3行事」。番号だけを等幅にする（日本語に font-mono は使わない） */
function SectionNumber({ num, children }: { num?: string; children: React.ReactNode }) {
  return (
    <p className="text-[13px] text-brand-700">
      {num && <span className="font-mono">{num} ／ </span>}
      {children}
    </p>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl leading-normal font-bold text-slate-900 md:text-4xl">{children}</h2>
  );
}

function SectionLead({ children }: { children: React.ReactNode }) {
  return <p className="text-sm leading-[1.9] text-slate-600 md:text-[15px]">{children}</p>;
}

export function EventsPage() {
  return (
    <div className="bg-white pt-20 [word-break:auto-phrase]">
      {/* Hero */}
      <section className="px-6 pt-6 pb-14 md:pt-10 lg:pb-24">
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
              <li aria-current="page">年間行事</li>
            </ol>
          </nav>

          <div className="grid items-center gap-10 pt-8 md:pt-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
            <div className="flex flex-col gap-6 md:gap-7">
              <SectionLabel>Events　年間行事</SectionLabel>
              <h1 className="text-[1.625rem] leading-[1.45] font-bold text-slate-900 motion-safe:animate-rise sm:text-[1.875rem] md:text-[2.75rem]">
                ひとりで悩むより
                <br />
                {/* 幅 390px 以上の画面では2行に収まる大きさにする。それより狭い画面では、語の途中ではなく「みんなで」の後で折り返す */}
                <span className="inline-block">みんなで</span>
                <span className="inline-block">盛り上がる1年を。</span>
              </h1>
              <p className="text-[15px] leading-[1.9] text-slate-600 md:text-[17px] md:leading-[1.95]">
                4月に基礎を学び、夏に最初の作品をつくり、秋の学園祭で展示する。Digitart
                の年間行事は、この流れに沿って組まれています。
              </p>

              {/* スマホ・タブレットでは写真を1枚だけ表示する */}
              <div className="rotate-[1.5deg] overflow-hidden rounded-2xl border-[5px] border-white shadow-lg lg:hidden">
                <ImageWithFallback
                  src="/images/events/sagamihara-fes.jpg"
                  alt="学園祭出展（相模原祭）の様子"
                  className="h-52 w-full object-cover md:h-80"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <ButtonLink href="/join" variant="primary" size="md">
                  入会案内
                </ButtonLink>
                <ButtonLink href={FLOW_STEPS[0].link.href} variant="outline-dark" size="md">
                  新歓の情報を見る
                </ButtonLink>
              </div>

              <dl className="mt-2 grid grid-cols-3 gap-3 border-t border-slate-200 pt-4 sm:flex sm:gap-7 sm:border-t-0 sm:pt-0">
                {HERO_FACTS.map((fact, i) => (
                  <div
                    key={fact.label}
                    className={`flex flex-col gap-0.5 sm:gap-1 ${i < HERO_FACTS.length - 1 ? "sm:border-r sm:border-slate-200 sm:pr-7" : ""}`}
                  >
                    <dt className="text-xs text-slate-600 md:text-[13px]">{fact.label}</dt>
                    <dd className="text-[1.375rem] leading-tight font-bold text-slate-900 md:text-[1.75rem]">
                      {fact.value}
                    </dd>
                    <dd className="text-[11px] leading-normal text-slate-600 md:text-xs">
                      {fact.note}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* PC 幅では3枚の写真を重ねて表示する */}
            <div className="relative hidden h-130 lg:block">
              {HERO_PHOTOS.map((photo, i) => (
                <div
                  key={photo.src}
                  className={`absolute overflow-hidden rounded-2xl border-[5px] border-white shadow-xl transition-transform duration-400 hover:scale-[1.03] hover:rotate-0 ${HERO_PHOTO_LAYOUT[i].frame}`}
                >
                  <ImageWithFallback
                    src={photo.src}
                    alt={photo.alt}
                    className={`w-full object-cover ${HERO_PHOTO_LAYOUT[i].image}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 01 注目の3行事 */}
      <section className="bg-slate-50/60 px-6 py-14 md:py-30">
        <div className="mx-auto flex max-w-6xl flex-col gap-7 md:gap-12">
          <div className="flex flex-col gap-2.5 md:gap-3.5">
            <SectionNumber num="01">注目の3行事</SectionNumber>
            <SectionHeading>いちばん盛り上がる3つの年間イベント</SectionHeading>
          </div>
          <div className="grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-10">
            {FEATURED_EVENTS.map((event) => (
              <article key={event.title} className="flex flex-col gap-3 md:gap-4.5">
                <ImageWithFallback
                  src={event.image}
                  alt={`${event.title}の様子`}
                  className="h-50 w-full rounded-2xl object-cover md:h-75 md:rounded-[20px]"
                />
                <p className="text-[13px] font-bold text-brand-700 md:text-sm">{event.lead}</p>
                <h3 className="text-[1.3125rem] font-bold text-slate-900 md:text-[1.625rem]">
                  {event.title}
                </h3>
                <p className="text-sm leading-[1.85] text-slate-600 md:text-[15px]">{event.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 02 1年の流れ */}
      <section className="px-6 py-14 md:py-30">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 md:gap-8">
          <div className="flex flex-col gap-2.5 md:gap-3.5">
            <SectionNumber num="02">1年の流れ</SectionNumber>
            <SectionHeading>学ぶ・つくる・見せる・ふり返る</SectionHeading>
            <SectionLead>
              最初の4つの行事は、新入生のためのものです。未経験からでも、夏には自分の作品ができあがります。
            </SectionLead>
          </div>

          <ol className="border-b border-slate-200">
            {FLOW_STEPS.map((step, i) => (
              <li
                key={step.id}
                className="grid gap-4 border-t border-slate-200 py-9 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-x-10 md:gap-y-6 md:py-16 lg:grid-cols-[7.5rem_minmax(0,5fr)_minmax(0,6fr)] lg:gap-12"
              >
                <div className="flex items-center gap-3.5 md:col-span-2 lg:col-span-1 lg:flex-col lg:items-start lg:gap-2.5">
                  <span className="font-mono text-xs text-brand-700 max-lg:order-2 md:text-[13px]">
                    STEP {i + 1}
                    <span className="block text-[13px] text-slate-600 lg:hidden">
                      {step.period}
                    </span>
                  </span>
                  <span
                    className={`flex size-14 shrink-0 items-center justify-center rounded-full font-bold text-white lg:size-18 ${i === 0 ? "bg-brand-800" : "bg-slate-900"} ${step.label.length > 3 ? "text-xs lg:text-base" : "text-[15px] lg:text-xl"}`}
                  >
                    {step.label}
                  </span>
                  <span className="hidden font-mono text-sm text-slate-600 lg:block">
                    {step.period}
                  </span>
                </div>

                <div className="flex flex-col gap-4 md:gap-6">
                  <h3 className="text-[1.375rem] leading-normal font-bold text-slate-900 md:text-[2rem] md:leading-[1.45]">
                    {step.heading}
                  </h3>
                  <ImageWithFallback
                    src={step.image}
                    alt={step.imageAlt}
                    className="h-50 w-full rounded-[14px] object-cover md:h-70 md:rounded-2xl"
                  />
                </div>

                <div className="flex flex-col gap-4">
                  <ul className="border-b border-slate-200">
                    {ANNUAL_EVENTS.filter((event) => event.step === step.id).map((event) => (
                      <li
                        key={event.title}
                        className="flex flex-col gap-1 border-t border-slate-200 py-3.5 md:grid md:grid-cols-[5.25rem_minmax(0,1fr)] md:gap-4 md:py-4.5"
                      >
                        <span className="font-mono text-[13px] text-brand-800 md:text-sm">
                          {event.month}
                        </span>
                        <span className="flex flex-col gap-1 md:gap-1.5">
                          <span className="font-bold text-slate-900 md:text-lg">{event.title}</span>
                          <span className="text-[13px] leading-[1.8] text-slate-600 md:text-sm">
                            {event.desc}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  {"link" in step && (
                    <Link
                      href={step.link.href}
                      className="group inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-bold text-brand-800 hover:text-brand-900"
                    >
                      {step.link.label}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 03 時期の一覧 */}
      <section className="bg-slate-50/60 px-6 py-14 md:py-30">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 md:gap-8">
          <div className="flex flex-col gap-2.5 md:gap-3.5">
            <SectionNumber num="03">時期の一覧</SectionNumber>
            <SectionHeading>年間スケジュール</SectionHeading>
            <SectionLead>時期は例年の目安です。</SectionLead>
          </div>
          <div className="grid items-start gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
            {SCHEDULE_TERMS.map((term) => (
              <div key={term.id}>
                <h3
                  className={`rounded-lg px-3 py-2 text-[13px] font-bold text-slate-900 md:rounded-[10px] md:px-3.5 md:py-2.5 md:text-sm ${term.className}`}
                >
                  {term.label}
                  <span className="ml-2 font-mono text-xs font-normal text-slate-600">
                    {term.months}
                  </span>
                </h3>
                <ul>
                  {ANNUAL_EVENTS.filter((event) => event.term === term.id).map((event) => (
                    <li
                      key={event.title}
                      className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 border-b border-slate-200 px-1 py-3 md:flex md:flex-col md:gap-0.5 md:py-3.5"
                    >
                      <span className="font-mono text-[13px] text-brand-800">{event.month}</span>
                      <span className="text-[15px] leading-normal font-bold text-slate-900">
                        {event.title}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 定例活動 */}
      <section className="px-6 py-14 md:py-30">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 md:gap-8">
          {/* 見出しの横にカードを並べると、カードが狭くなり「相模原キャンパス F棟」が枠からはみ出すため、見出しの下に並べる */}
          <div className="flex flex-col gap-5 md:gap-8">
            <div className="flex flex-col gap-2.5 md:gap-3.5">
              <SectionNumber>
                <span className="font-mono">Regular</span>
              </SectionNumber>
              <SectionHeading>
                行事のない日も、
                <br />
                週2回の対面とDiscordで。
              </SectionHeading>
            </div>
            <dl className="grid gap-3 md:grid-cols-3 md:gap-4">
              {REGULAR_ACTIVITIES.map((act) => (
                <div
                  key={act.label}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4.5 md:flex-col md:items-start md:justify-start md:gap-1.5 md:rounded-[20px] md:px-7 md:py-6"
                >
                  <dt className="text-[13px] text-slate-600 md:text-sm">{act.label}</dt>
                  <dd className="text-right font-bold text-slate-900 md:text-left md:text-xl lg:text-2xl">
                    {act.value}
                    <span className="block text-xs font-normal text-slate-600 md:mt-1.5 md:text-sm">
                      {act.note}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-2.5 rounded-[18px] bg-slate-900 p-6 text-white md:gap-2 md:rounded-[20px] md:px-9 md:py-8">
            <p className="text-xs font-bold tracking-[0.2em] text-brand-300 md:text-[13px]">
              AOYAMA CAMPUS
            </p>
            <h3 className="text-[1.1875rem] font-bold md:text-[1.375rem]">
              青山キャンパスの学生へ
            </h3>
            <p className="text-sm leading-[1.85] text-slate-300 md:text-[15px]">
              青山キャンパスでの定例活動を準備しています。それまでは、Discord
              とオンラインの行事（夏季輪講など）から参加できます。青山祭にも毎年出展しています。
            </p>
          </div>
        </div>
      </section>

      <JoinUsSection />
    </div>
  );
}
