import { JoinUsSection } from "@/components/sections/JoinUsSection";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { EventCalendar } from "@/features/events/components/EventCalendar";
import { getUpcomingEvents } from "@/features/events/events";
import { HomeHero } from "@/features/home/components/HomeHero";
import { PickupPages } from "@/features/home/components/PickupPages";
import { getPickupItems } from "@/features/home/displayPeriod";
import { getAllArticles } from "@/features/news/articles";
import { NewsList } from "@/features/news/components/NewsList";
import { SITE_URL } from "@/lib/constants";

import type { Metadata } from "next";

// title などはルートレイアウトの既定値を使う。canonical は、ルートレイアウトに置くと 404 などのページにも引き継がれるため、トップページにだけ付ける
export const metadata: Metadata = {
  // サイトマップと同じ表記（末尾にスラッシュ）にする
  alternates: { canonical: `${SITE_URL}/` },
};

export default function Home() {
  const allArticles = getAllArticles();
  const upcomingEvents = getUpcomingEvents();

  return (
    <div className="bg-transparent text-slate-900">
      <ScrollToTop />
      {/* ── Hero ─────────────────────────────────────────── */}
      <HomeHero />

      {/* ── Main Content (slides over fixed hero) ────────── */}
      <div className="relative z-10 overflow-clip bg-white shadow-[0_-16px_40px_rgba(0,0,0,0.22)]">
        {/* ── Schedule ─────────────────────────────────────── */}
        <section className="border-b border-slate-100 py-16 md:py-28">
          <div className="mx-auto max-w-5xl px-6 md:px-12">
            <div className="mb-10 md:mb-14">
              <Eyebrow className="mb-2 md:mb-3">Events</Eyebrow>
              <h2 className="text-2xl leading-tight font-black text-slate-900 md:text-5xl">
                直近のイベント
              </h2>
            </div>
            <EventCalendar events={upcomingEvents} />
          </div>
        </section>

        {/* ── Pick Up Pages ─────────────────────────────────── */}
        <section className="border-b border-slate-100 bg-slate-50/60 py-16 md:py-28">
          <div className="mx-auto max-w-5xl px-6 md:px-12">
            <div className="mb-10 md:mb-14">
              <Eyebrow className="mb-2 md:mb-3">Topics</Eyebrow>
              <h2 className="text-2xl leading-tight font-black text-slate-900 md:text-5xl">
                トピックス
              </h2>
            </div>
            <PickupPages items={getPickupItems()} />
          </div>
        </section>

        {/* ── News ─────────────────────────────────────────── */}
        <section className="border-b border-slate-100 py-16 md:py-28">
          <div className="mx-auto max-w-5xl px-6 md:px-12">
            <div className="mb-10 flex items-end justify-between md:mb-14">
              <div>
                <Eyebrow className="mb-2 md:mb-3">Latest News</Eyebrow>
                <h2 className="text-2xl leading-tight font-black text-slate-900 md:text-5xl">
                  お知らせ
                </h2>
              </div>
              {/* メンバー向けの操作なので、記事を読み終えた位置（リストの下）ではなく見出しの横に控えめな見た目で置く */}
              <ButtonLink
                href="/admin/news/login"
                variant="neutral"
                size="sm"
                aria-label="記事を書く"
              >
                <svg
                  className="h-4 w-4 shrink-0 md:h-5 md:w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
                <span className="hidden sm:inline">記事を書く</span>
              </ButtonLink>
            </div>

            <NewsList articles={allArticles} maxItemsPerTab={5} />

            {/* 一覧を読み終えた人が次に押す操作なので、画面幅によらずリストの直下に置く */}
            <div className="mt-8 flex justify-center md:mt-10">
              <ButtonLink href="/news" variant="outline" size="md">
                すべて見る →
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* ── Join Us ──────────────────────────────────────── */}
        <JoinUsSection />
      </div>
    </div>
  );
}
