import { ArrowRight, Clock, ExternalLink, Map as MapIcon, MapPin } from "lucide-react";

import { JoinUsSection } from "@/components/sections/JoinUsSection";
import { ButtonLink } from "@/components/ui/Button";
import { Card, cardClassName } from "@/components/ui/Card";
import { ContactLinkCard } from "@/components/ui/ContactLinkCard";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { InstagramIcon, XIcon } from "@/components/ui/SocialIcons";
import { FestivalHero } from "@/features/festival/components/FestivalHero";
import { FestivalWorkList } from "@/features/festival/components/FestivalWorkList";
import { formatFestivalDate, isFestivalOver } from "@/features/festival/data";
import type { Festival } from "@/features/festival/schema";
import { SOCIAL_LINKS } from "@/lib/constants";
import { todayInTokyo } from "@/lib/date";

type FestivalPageProps = {
  festival: Festival;
  /** ヒーローの背景画像（/images/... の形式） */
  heroImage: string;
};

/** トップページと同じ見出しの組み方（英字ラベル + 大見出し） */
function SectionHeading({ en, ja, lead }: { en: string; ja: string; lead?: string }) {
  return (
    <div className="mb-10 md:mb-14">
      <Eyebrow className="mb-2 md:mb-3">{en}</Eyebrow>
      <h2 className="text-2xl leading-tight font-black text-slate-900 md:text-5xl">{ja}</h2>
      {lead && (
        <p className="mt-4 text-sm leading-relaxed font-medium text-slate-600 md:text-base">
          {lead}
        </p>
      )}
    </div>
  );
}

/** 学園祭ポータル（展示場所・作品一覧・SNS・団体紹介） */
export function FestivalPage({ festival, heroImage }: FestivalPageProps) {
  const { venue } = festival;
  // ページは静的に生成されるため、ビルドした日で判定する（終了後の最初の再ビルドから切り替わる）
  const isOver = isFestivalOver(festival, todayInTokyo());
  // 終了後は構内マップを案内する必要がないため、未用意なら「準備中」の枠ごと出さない
  const showMap = venue.mapImage !== null || !isOver;

  return (
    <div className="bg-white text-slate-900">
      <FestivalHero festival={festival} image={heroImage} isOver={isOver} />

      {/* ── Access ───────────────────────────────────────── */}
      <section id="access" className="scroll-mt-16 border-b border-slate-100 py-16 md:py-28">
        <div className="mx-auto max-w-5xl px-6 md:px-12">
          <SectionHeading en="Access" ja="開催日時・展示場所" />

          <div className={`grid gap-8 md:gap-10 ${showMap ? "md:grid-cols-2" : ""}`}>
            <div className="reveal space-y-6">
              {/* 開催日 */}
              <ul className="grid grid-cols-2 gap-3">
                {festival.days.map((day, i) => {
                  const { monthDay, weekday } = formatFestivalDate(day.date);
                  return (
                    <Card as="li" key={day.date} padding="sm">
                      <p className="text-[10px] font-bold tracking-[0.25em] text-brand-strong uppercase md:text-xs">
                        Day {i + 1}
                      </p>
                      <p className="mt-1 text-3xl font-black text-slate-900 md:text-4xl">
                        {monthDay}
                        <span className="ml-1 text-base font-bold text-slate-500">({weekday})</span>
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-slate-600">
                        <Clock className="h-4 w-4 text-brand-strong" />
                        {day.open}〜{day.close}
                      </p>
                    </Card>
                  );
                })}
              </ul>

              {/* 場所 */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5 md:p-6">
                <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <MapPin className="h-4 w-4 text-brand-strong" />
                  {venue.campus}
                </p>
                <p className="text-2xl font-black text-slate-900 md:text-3xl">{venue.place}</p>
                <p className="mt-2 text-sm font-medium text-slate-500">{venue.address}</p>
                {venue.note && (
                  <p className="mt-4 rounded-xl bg-white p-3 text-sm leading-relaxed font-medium whitespace-pre-line text-slate-600">
                    {venue.note}
                  </p>
                )}
                <ButtonLink href={venue.googleMapsUrl} variant="outline" size="sm" className="mt-5">
                  Google マップで開く
                  <ExternalLink className="h-4 w-4" />
                </ButtonLink>
              </div>
            </div>

            {/* 構内マップ */}
            {showMap && (
              <div className="reveal">
                {venue.mapImage ? (
                  <a
                    href={venue.mapImage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cardClassName({
                      padding: "none",
                      interactive: true,
                      className: "block overflow-hidden",
                    })}
                    title="構内マップを拡大して見る"
                  >
                    <ImageWithFallback
                      src={venue.mapImage}
                      alt={`${venue.campus} 構内マップ（展示場所: ${venue.place}）`}
                      className="h-full w-full object-contain"
                    />
                  </a>
                ) : (
                  <div className="flex aspect-[4/3] h-full w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                    <MapIcon className="h-10 w-10" />
                    <p className="text-sm font-bold">構内マップは準備中です</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Works ────────────────────────────────────────── */}
      <section
        id="works"
        className="scroll-mt-16 border-b border-slate-100 bg-slate-50/60 py-16 md:py-28"
      >
        <div className="mx-auto max-w-6xl px-6 md:px-12">
          <SectionHeading
            en="Works"
            ja="展示作品"
            lead={
              isOver
                ? "メンバーが制作したゲーム・Webアプリ・ハードウェア作品を展示しました。"
                : "メンバーが制作したゲーム・Webアプリ・ハードウェア作品を展示しています。「体験できます」の作品は会場で実際に遊べます。"
            }
          />
          <FestivalWorkList works={festival.works} isOver={isOver} />
        </div>
      </section>

      {/* ── SNS ──────────────────────────────────────────── */}
      <section className="border-b border-slate-100 py-16 md:py-28">
        <div className="mx-auto max-w-5xl px-6 md:px-12">
          <SectionHeading
            en="Follow Us"
            ja="最新情報"
            lead={
              isOver
                ? "活動の最新情報は SNS で発信しています。"
                : "展示の最新情報は SNS で発信しています。"
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <ContactLinkCard
              href={SOCIAL_LINKS.twitter.url}
              label={SOCIAL_LINKS.twitter.label}
              sub={SOCIAL_LINKS.twitter.handle}
              icon={<XIcon />}
              tone="x"
            />
            <ContactLinkCard
              href={SOCIAL_LINKS.instagram.url}
              label={SOCIAL_LINKS.instagram.label}
              sub={SOCIAL_LINKS.instagram.handle}
              icon={<InstagramIcon />}
              tone="instagram"
            />
          </div>
        </div>
      </section>

      {/* ── About ────────────────────────────────────────── */}
      <section className="bg-slate-50/60 py-16 md:py-28">
        <div className="mx-auto max-w-5xl px-6 md:px-12">
          <SectionHeading en="About Us" ja="Digitart について" />
          <div className="reveal">
            <p className="mb-8 max-w-3xl text-base leading-relaxed font-medium text-slate-600 md:text-lg">
              Digitart テクノロジー愛好会は青山学院大学公認の学生団体です。
              <br />
              プログラミング・ゲーム開発・デザインを横断しながら、仲間と一緒にプロダクトをつくっています。
            </p>
            <ButtonLink href="/about" variant="outline" size="sm">
              活動内容を見る
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </div>
      </section>

      <JoinUsSection />
    </div>
  );
}
