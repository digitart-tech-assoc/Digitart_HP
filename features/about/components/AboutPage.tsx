import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { JoinUsSection } from "@/components/sections/JoinUsSection";
import { ButtonLink } from "@/components/ui/Button";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { AboutHeroIllustration } from "@/features/about/components/AboutHeroIllustration";
import { SectionLabel } from "@/features/about/components/SectionLabel";
import { DOMAIN_CARDS, GUIDE_CARDS, HERO_PHOTOS, OVERVIEW_FACTS } from "@/features/about/data";

// 写真は中央だけ高くして、3 枚の下端をそろえる
const PHOTO_HEIGHT_CLASSES = ["h-44 md:h-[300px]", "h-56 md:h-[380px]", "h-44 md:h-[300px]"];

export function AboutPage() {
  return (
    <div className="bg-white pt-20 [word-break:auto-phrase]">
      {/* Hero */}
      <section className="px-6 pt-6 md:pt-10">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="パンくずリスト" className="text-[13px] text-gray-500">
            <ol className="flex items-center gap-3">
              <li>
                <Link href="/" className="hover:text-brand-700">
                  ホーム
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Digitart について</li>
            </ol>
          </nav>

          <div className="grid items-center gap-12 pt-8 pb-12 md:grid-cols-2 md:pt-14 md:pb-18">
            <div className="flex flex-col gap-7">
              <SectionLabel>About us</SectionLabel>
              <h1 className="animate-rise text-4xl leading-[1.4] font-bold tracking-wide text-slate-900 md:text-5xl lg:text-6xl lg:leading-[1.35]">
                「好き」を、
                <br />
                技術で
                <span className="bg-[linear-gradient(transparent_62%,var(--color-brand-200)_62%)]">
                  カタチ
                </span>
                に。
              </h1>
              <p className="max-w-xl text-[15px] leading-[1.9] text-slate-600 md:text-[17px] md:leading-loose">
                Digitart
                テクノロジー愛好会は、青山学院大学公認の技術系サークルです。Webアプリ、ゲーム、AI、デザイン。未経験からでも、仲間と一緒に「つくりたい」を実装しています。
              </p>
            </div>
            <AboutHeroIllustration />
          </div>

          <div className="grid items-end gap-5 sm:grid-cols-3">
            {HERO_PHOTOS.map((photo, i) => (
              <ImageWithFallback
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                className={`w-full rounded-[20px] object-cover md:rounded-3xl ${PHOTO_HEIGHT_CLASSES[i]}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="px-6 pt-18 md:pt-30">
        <div className="mx-auto flex max-w-6xl reveal flex-col gap-8 lg:flex-row lg:gap-16">
          <div className="flex shrink-0 flex-col gap-3.5 lg:w-60">
            <SectionLabel>Overview</SectionLabel>
            <h2 className="text-[1.75rem] leading-[1.4] font-bold text-slate-900 md:text-[2.5rem]">
              団体概要
            </h2>
          </div>
          <dl className="grid flex-1 grid-cols-2 border-t border-slate-900 lg:grid-cols-4">
            {OVERVIEW_FACTS.map((fact) => (
              <div key={fact.label} className="border-b border-slate-200 py-6 pr-3 md:py-7 md:pr-6">
                <dt className="text-sm text-gray-500">{fact.label}</dt>
                {fact.lines ? (
                  <dd className="mt-2.5 text-[15px] leading-relaxed font-bold text-slate-900 md:text-lg">
                    {fact.lines.map((line, i) => (
                      <span key={line}>
                        {i > 0 && <br />}
                        {line}
                      </span>
                    ))}
                  </dd>
                ) : (
                  <dd className="mt-2.5 text-3xl font-bold text-slate-900 md:text-4xl">
                    {fact.value}
                    <span className="ml-1 text-sm md:text-[17px]">{fact.unit}</span>
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* What we do */}
      <section className="px-6 pt-18 md:pt-30">
        <div className="mx-auto flex max-w-6xl reveal flex-col gap-12">
          <div className="flex flex-col gap-3.5">
            <SectionLabel>What we do</SectionLabel>
            <h2 className="text-[1.75rem] leading-[1.4] font-bold text-slate-900 md:text-[2.5rem]">
              3つの領域で、つくる。
            </h2>
          </div>
          <div className="grid gap-12 md:grid-cols-3">
            {DOMAIN_CARDS.map((card) => (
              <div key={card.title} className="flex flex-col gap-4">
                <div className="flex size-18 items-center justify-center rounded-full bg-brand-50">
                  <card.icon
                    aria-hidden="true"
                    strokeWidth={1.6}
                    className="size-8 text-slate-900"
                  />
                </div>
                <h3 className="text-[22px] font-bold text-slate-900">{card.title}</h3>
                <p className="text-[15px] leading-[1.9] text-slate-600">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Explore（下の案内セクションの見出し） */}
      <section className="px-6 pt-18 pb-2 md:pt-36 md:pb-6">
        <div className="mx-auto flex max-w-6xl reveal flex-col gap-3.5">
          <SectionLabel>Explore</SectionLabel>
          <h2 className="text-[1.75rem] leading-[1.4] font-bold text-slate-900 md:text-[2.5rem]">
            Digitart を知る
          </h2>
        </div>
      </section>

      {/* Detailed Guide Sections */}
      {GUIDE_CARDS.map((card, i) => (
        <section
          key={card.num}
          className={`px-6 py-20 md:py-32 ${i % 2 === 0 ? "bg-slate-50/60" : "bg-white"}`}
        >
          <div className="mx-auto max-w-6xl">
            <div
              className={`flex reveal flex-col ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"} items-center gap-12`}
            >
              <div className="flex-1">
                <div className="mb-4 flex items-center gap-3">
                  <span className="text-[10px] font-bold tracking-[0.3em] text-brand uppercase md:text-xs">
                    {card.subtitle}
                  </span>
                </div>
                <h2 className="mb-8 text-3xl leading-tight font-black text-slate-900 md:text-5xl">
                  {card.title}
                </h2>
                <p className="mb-10 text-lg leading-relaxed font-medium text-slate-600">
                  {card.desc}
                </p>
                <ButtonLink href={card.to} variant="outline-dark" size="md" className="group">
                  詳しく見る
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </ButtonLink>
              </div>
              <div className="flex-1">
                <Link href={card.to} className="block">
                  <div
                    className={`overflow-hidden rounded-2xl border-4 border-white shadow-xl transition-transform duration-400 hover:scale-[1.03] ${i % 2 === 0 ? "hover:rotate-2" : "hover:-rotate-2"}`}
                  >
                    <ImageWithFallback
                      src={card.image}
                      alt={card.title}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>
      ))}

      <JoinUsSection />
    </div>
  );
}
