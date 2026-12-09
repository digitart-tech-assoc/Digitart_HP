import { ArrowRight, ArrowUpRight, Monitor } from "lucide-react";
import Link from "next/link";

import { JoinUsSection } from "@/components/sections/JoinUsSection";
import { ButtonLink } from "@/components/ui/Button";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { WorkList } from "@/features/works/components/WorkList";
import { HERO_IMAGES, WORKS } from "@/features/works/data";
import { workVerb } from "@/features/works/filter";

/** PC 幅で重ねて表示する3枚の画面の位置（HERO_IMAGES と同じ順） */
const HERO_IMAGE_LAYOUT = [
  "top-6 left-0 h-62 w-[62%]",
  "top-0 right-0 h-50 w-[46%]",
  "right-[8%] bottom-0 h-52 w-[58%]",
];

const PICKUP_WORKS = WORKS.filter((work) => work.pickup);

/** 各セクションの見出しの上の「01 ／ はじめの3本」。番号だけを等幅にする（日本語に font-mono は使わない） */
function SectionNumber({ num, children }: { num: string; children: React.ReactNode }) {
  return (
    <p className="text-[13px] text-brand-800">
      <span className="font-mono">{num} ／ </span>
      {children}
    </p>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl leading-normal font-bold text-slate-900 md:text-4xl">{children}</h2>
  );
}

export function WorksPage() {
  return (
    <div className="bg-white pt-20 [word-break:auto-phrase]">
      {/* スマホで画面下に固定する入会案内のバーを、Join Us の手前で止めるために囲む */}
      <div>
        {/* Hero */}
        <section className="px-6 pt-6 pb-10 md:pt-10 lg:pb-22">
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
                <li aria-current="page">作品紹介</li>
              </ol>
            </nav>

            <div className="grid items-center gap-10 pt-8 md:pt-14 lg:grid-cols-2 lg:gap-14">
              <div className="flex flex-col gap-5 md:gap-6">
                <SectionLabel>Works　作品紹介</SectionLabel>
                <h1 className="text-[2rem] leading-[1.4] font-bold text-slate-900 motion-safe:animate-rise md:text-[3.5rem] md:leading-[1.35] lg:text-[2.75rem] xl:text-[3.25rem]">
                  まず、
                  <br />
                  遊んでみてください。
                </h1>
                <p className="max-w-xl text-[15px] leading-[1.9] text-slate-600 md:text-[17px] md:leading-[1.95]">
                  メンバーがつくったゲームとWebアプリ、{WORKS.length}
                  作品をブラウザでそのまま試せます。インストールも登録もいりません。
                </p>

                {/* スマホ・タブレットでは画面を1枚だけ表示する */}
                <ImageWithFallback
                  src={HERO_IMAGES[0]}
                  alt=""
                  className="h-50 w-full rounded-2xl bg-slate-100 object-cover md:h-80 lg:hidden"
                />

                <p className="flex items-start gap-2.5 rounded-[14px] border border-slate-200 bg-slate-50/60 px-4 py-3.5 text-sm leading-[1.7] text-slate-700 lg:order-last lg:items-center lg:border-0 lg:bg-transparent lg:p-0 lg:text-slate-600">
                  <Monitor aria-hidden="true" className="size-5 shrink-0" />
                  パソコンでの操作がおすすめです。スマホでは動かない作品もあります。
                </p>

                <div>
                  <ButtonLink href="#play" variant="primary" size="md" className="w-full sm:w-auto">
                    遊べる作品を見る
                    <ArrowRight aria-hidden="true" className="size-4.5" />
                  </ButtonLink>
                </div>
              </div>

              {/* PC 幅では3作品の画面を重ねて表示する（装飾なので読み上げない） */}
              <div aria-hidden="true" className="relative hidden h-110 lg:block">
                {HERO_IMAGES.map((src, i) => (
                  <ImageWithFallback
                    key={src}
                    src={src}
                    alt=""
                    className={`absolute rounded-[18px] bg-slate-100 object-cover shadow-[0_18px_40px_rgba(15,23,42,0.12)] ${HERO_IMAGE_LAYOUT[i]}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 01 はじめの3本 */}
        <section className="bg-slate-50/60 px-6 py-12 md:py-24">
          <div className="mx-auto flex max-w-6xl flex-col gap-5 md:gap-9">
            <div className="flex flex-col gap-2 md:gap-3.5">
              <SectionNumber num="01">はじめの3本</SectionNumber>
              <SectionHeading>迷ったら、この3本から。</SectionHeading>
            </div>
            <div className="grid gap-5 md:gap-6 lg:grid-cols-3">
              {PICKUP_WORKS.map((work) => {
                const verb = workVerb(work.kind);
                return (
                  <article
                    key={work.title}
                    className="flex flex-col gap-3.5 rounded-[22px] border border-slate-200 bg-white p-4 md:p-5"
                  >
                    <ImageWithFallback
                      src={work.image}
                      alt={`${work.title}の画面`}
                      className="h-50 w-full rounded-[14px] bg-slate-100 object-cover md:h-60"
                    />
                    <p className="self-start rounded-full bg-brand-100 px-3 py-1 text-[13px] font-bold text-brand-800">
                      {work.pickup?.tag}
                    </p>
                    <h3 className="text-xl leading-[1.45] font-bold text-slate-900 md:text-[1.375rem]">
                      {work.title}
                    </h3>
                    <p className="text-sm leading-[1.85] text-slate-600 md:text-[15px]">
                      {work.pickup?.desc}
                    </p>
                    <p className="text-sm text-slate-600">制作：{work.creator}</p>
                    <ButtonLink
                      href={work.url}
                      variant="primary"
                      size="md"
                      className="mt-auto w-full"
                      aria-label={`${work.title}を${verb}（新しいタブで開きます）`}
                    >
                      {verb}
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                    </ButtonLink>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 02 遊べる作品（上部のボタンからここへ移動する。固定ヘッダーの高さ分だけ下げて止める） */}
        <section id="play" className="scroll-mt-20 px-6 py-12 md:pt-24 md:pb-28">
          <div className="mx-auto flex max-w-6xl flex-col gap-5 md:gap-8">
            <div className="flex flex-col gap-2 md:gap-3.5">
              <SectionNumber num="02">遊べる作品</SectionNumber>
              <SectionHeading>ブラウザで遊べる、{WORKS.length}作品。</SectionHeading>
              <p className="text-sm leading-[1.8] text-slate-600 md:text-[15px] md:leading-[1.9]">
                カードを押すと、作品のページが新しいタブで開きます。
              </p>
            </div>
            <WorkList />
          </div>
        </section>

        {/* つくる側への案内 */}
        <section className="px-6 pb-14 md:pb-30">
          <div className="mx-auto grid max-w-6xl items-center gap-5 rounded-[22px] bg-brand-100 px-5.5 py-7 md:gap-12 md:rounded-[28px] md:p-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="flex flex-col gap-3.5 md:gap-4">
              <p className="text-[13px] font-bold text-brand-800 md:text-sm">
                ここにある作品は、すべてメンバーがつくりました
              </p>
              <h2 className="text-2xl leading-[1.45] font-bold text-slate-900 md:text-4xl">
                遊んだら、次はつくる側に。
              </h2>
              <p className="text-sm leading-[1.85] text-slate-600 md:text-base md:leading-[1.9]">
                プログラミングの経験は問いません。4月の新入生向け講座から、つくり始められます。
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <ButtonLink href="/join" variant="primary" size="md" className="w-full">
                入会案内を見る
                <ArrowRight aria-hidden="true" className="size-4.5" />
              </ButtonLink>
              <ButtonLink href="/about/events" variant="outline-dark" size="md" className="w-full">
                作品が生まれる年間行事
                <ArrowRight aria-hidden="true" className="size-4.5" />
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* スマホでは、読んでいる間ずっと入会案内へのボタンを画面下に表示する */}
        <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
          <span className="text-[13px] leading-normal text-slate-600">
            遊んだら、次はつくる側に
          </span>
          <ButtonLink href="/join" variant="primary" size="sm">
            入会案内
            <ArrowRight aria-hidden="true" className="size-4" />
          </ButtonLink>
        </div>
      </div>

      <JoinUsSection />
    </div>
  );
}
