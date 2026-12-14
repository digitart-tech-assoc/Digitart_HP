import "./aoyamaIllustrations.css";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { ByPhase } from "@/features/aoyama/components/ByPhase";
import { CampusIllustration } from "@/features/aoyama/components/CampusIllustration";
import { DoorCards } from "@/features/aoyama/components/DoorCards";
import { HeroStage } from "@/features/aoyama/components/HeroStage";
import { RoadmapTimeline } from "@/features/aoyama/components/RoadmapTimeline";
import { SenpaiDeck } from "@/features/aoyama/components/SenpaiDeck";
import { StickyJoinCta } from "@/features/aoyama/components/StickyJoinCta";
import {
  ALUMNI_NOTE,
  ctaHref,
  type Door,
  DOOR_FAQ,
  DOOR_NOW,
  DOOR_VOICES,
  FEATURED_WORKS,
  FOUNDING_APPLY_URL,
  FOUNDING_PROMISES,
  JOIN_AFFILIATIONS,
  joinHref,
  PHASE_COPY,
  type PhaseCopy,
  PLAN_IDEAS,
  RELATED_LINKS,
  TRACK_RECORD,
  WEEKLY_FACTS,
} from "@/features/aoyama/data";
import {
  getCampusSources,
  readDeclarationTitleSvg,
  readDoorSvgs,
  readJoinSvg,
  readRoadmapSvg,
  readSenpaiSvg,
  readStatSvgs,
} from "@/features/aoyama/illustrations";
import { HERO_MODE_SCRIPT } from "@/features/aoyama/opening";
import { todayInTokyo } from "@/lib/date";

/* ── このページの中で繰り返し使う部品 ─────────────────── */

/** 矢印の入った丸。ボタン・リンクの右端に置く */
function ArrowCircle({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex flex-none items-center justify-center rounded-full ${className}`}
    >
      <ArrowRight className="size-4" strokeWidth={2.6} />
    </span>
  );
}

type PillLinkProps = {
  href: string;
  sub: string;
  main: string;
  /** 濃い緑の面の上に置くときは light（白い面のボタン）。door は所属ごとの色（--door）で塗る */
  tone?: "dark" | "light" | "door";
  className?: string;
  id?: string;
};

/** 補足つきの大きなボタン。入会・応募など、このページで押してほしい操作に使う */
function PillLink({ href, sub, main, tone = "dark", className = "", id }: PillLinkProps) {
  const isExternal = /^https?:\/\//.test(href);
  const classes = `inline-flex min-h-15 items-center justify-between gap-4 rounded-full py-2 pr-2 pl-6 transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:outline-none ${
    {
      dark: "bg-brand-800 text-white shadow-[0_8px_22px_rgb(67_96_29/0.25)]",
      light: "border-[1.5px] border-brand-200 bg-white text-brand-800",
      door: "bg-(--door) text-white shadow-[0_8px_22px_rgb(15_23_42/0.18)]",
    }[tone]
  } ${className}`;
  const content = (
    <>
      <span className="flex flex-col leading-[1.3]">
        <span
          className={`text-xs font-semibold ${tone === "light" ? "text-brand-800" : "text-white/85"}`}
        >
          {sub}
        </span>
        <span className="text-base font-black">{main}</span>
      </span>
      <ArrowCircle
        className={`size-11 ${
          {
            dark: "bg-white text-brand-800",
            light: "bg-brand-800 text-white",
            door: "bg-white text-(--door)",
          }[tone]
        }`}
      />
    </>
  );
  return isExternal ? (
    <a id={id} href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      {content}
    </a>
  ) : (
    <Link id={id} href={href} className={classes}>
      {content}
    </Link>
  );
}

/** 見出しの上の英字ラベル。ひし形の印を付ける */
function Label({ children, onDark = false }: { children: React.ReactNode; onDark?: boolean }) {
  return (
    <p
      className={`flex items-center gap-2.5 text-[15px] font-semibold tracking-[0.04em] lg:text-[17px] ${
        onDark ? "text-brand-200" : "text-brand-800"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-2.5 rotate-45 rounded-[3px] ${onDark ? "bg-brand-400" : "bg-brand-logo"}`}
      />
      {children}
    </p>
  );
}

type SectionHeaderProps = {
  label: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  onDark?: boolean;
};

/** セクションの見出し。PC 幅では見出しと説明文を左右に並べる */
function SectionHeader({ label, title, lead, onDark = false }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-3.5 lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end lg:gap-12">
      <div className="flex flex-col gap-2.5">
        <Label onDark={onDark}>{label}</Label>
        <h2
          className={`text-[28px] leading-[1.45] font-black tracking-[0.02em] lg:text-[44px] ${
            onDark ? "text-white" : "text-slate-900"
          }`}
        >
          {title}
        </h2>
      </div>
      {lead && (
        <p
          className={`text-[15px] leading-loose lg:text-base ${onDark ? "text-brand-100" : "text-slate-600"}`}
        >
          {lead}
        </p>
      )}
    </div>
  );
}

/** public/images/aoyama-initiative/ の SVG を、そのまま描画する（features/aoyama/illustrations.ts） */
function InlineSvg({ svg, className = "" }: { svg: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block [&>svg]:h-auto [&>svg]:w-full ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

/** ページの横幅と左右の余白 */
const CONTAINER = "mx-auto max-w-7xl px-4 lg:px-10";

/**
 * 入学前（3月まで）と4月からで変わる部分。両方をサーバーで描画しておき、閲覧した日で選ぶ（ByPhase）。
 * builtOn はページをビルドした日で、サーバーで描画するときはこの日で選ぶ
 */
function Phased({
  builtOn,
  render,
}: {
  builtOn: string;
  render: (copy: PhaseCopy) => React.ReactNode;
}) {
  return (
    <ByPhase
      builtOn={builtOn}
      before={render(PHASE_COPY.before)}
      after={render(PHASE_COPY.after)}
    />
  );
}

/** 画面の下に固定するボタンを、ヒーローのボタンが見えている間は隠すための id */
const HERO_CTA_ID = "hero-cta";

/* ── ヒーロー ──────────────────────────────────── */

function Hero({ builtOn }: { builtOn: string }) {
  return (
    <>
      {/* 演出の有無を、ヒーローを描画する前に決める（features/aoyama/opening.ts） */}
      <script dangerouslySetInnerHTML={{ __html: HERO_MODE_SCRIPT }} />
      <HeroStage
        title={
          <span className="block" dangerouslySetInnerHTML={{ __html: readDeclarationTitleSvg() }} />
        }
        illustration={<CampusIllustration sources={getCampusSources()} />}
        lead={
          <>
            <h1 className="aoyama-lead text-[34px] leading-[1.3] font-black tracking-[0.02em] text-slate-900 [transition-delay:0.85s] min-[390px]:text-[36px] lg:text-[54px]">
              青山の、
              <br />
              <span className="text-brand-800">最初のメンバー</span>へ。
            </h1>
            {/* スマホ幅では、イラストに重ねる文字を減らすため短くする */}
            <p className="aoyama-lead text-sm leading-[1.85] font-medium text-slate-600 [transition-delay:1.05s] lg:max-w-[440px] lg:text-base lg:leading-[1.95]">
              <span className="lg:hidden">
                2027年春、青山キャンパスで活動を始めます。
                <br />
                プログラミング未経験の人も、文系の人も。
              </span>
              <span className="hidden lg:inline">
                授業で学ぶ統計・Pythonを、仲間と“動くもの”にする場所。2027年春、Digitart
                テクノロジー愛好会は青山キャンパスで活動を始めます。プログラミング未経験の人も、文系の人も。
              </span>
            </p>
          </>
        }
        actions={
          <div className="flex flex-col gap-3.5 lg:items-start">
            <Phased
              builtOn={builtOn}
              render={({ cta }) => (
                <PillLink
                  id={HERO_CTA_ID}
                  href={ctaHref(cta, "hero")}
                  sub={cta.sub}
                  main={cta.main}
                  className="w-full lg:w-auto"
                />
              )}
            />
            {/* スマホ幅では、ボタンだけを残してイラストを広く見せる（所属への入り口はすぐ下の「あなたは、どちら？」にある） */}
            <div className="hidden flex-wrap items-center gap-x-[18px] gap-y-1.5 text-sm font-bold lg:flex">
              <a
                href="#for-gakkan"
                className="inline-flex min-h-10 items-center border-b-[1.5px] border-brand-200 text-brand-800"
              >
                学環の人へ ↓
              </a>
              <a
                href="#for-bunkei"
                className="inline-flex min-h-10 items-center border-b-[1.5px] border-brand-200 text-brand-800"
              >
                文系学部の人へ ↓
              </a>
              <Link href="/about" className="inline-flex min-h-10 items-center text-slate-600">
                Digitartとは？
              </Link>
            </div>
            {/* スクロールを促す線（スマホ幅のみ。PC 幅は HeroStage の右下に出す） */}
            <a
              href="#for-you"
              aria-label="下へスクロール"
              className="aoyama-lead flex flex-col items-center gap-1 self-center pt-0.5 text-[10.5px] font-bold tracking-[0.2em] text-slate-500 [transition-delay:1.45s] lg:hidden"
            >
              SCROLL
              <span className="relative block h-[18px] w-px overflow-hidden bg-slate-900/15">
                <span className="aoyama-scroll-cue absolute inset-0 bg-slate-500" />
              </span>
            </a>
          </div>
        }
      />
    </>
  );
}

/* ── For you（所属ごとの入り口） ─────────────────────── */

const DOOR_JOIN_LABELS: Record<Door, string> = {
  gakkan: "学環の人として仮入会する",
  bunkei: "文系学部の人として仮入会する",
};

/** 所属ごとの案内。色（--door など）は DoorCards が所属ごとに付ける */
function DoorPanel({ door, builtOn, svg }: { door: Door; builtOn: string; svg: string }) {
  const voice = DOOR_VOICES[door];
  return (
    <div className="flex flex-col gap-4 rounded-[22px] bg-(--door-soft) px-3.5 py-4 lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start lg:gap-7 lg:rounded-[26px] lg:p-6">
      <dl className="flex flex-col gap-2">
        {DOOR_FAQ[door].map((item) => (
          <div
            key={item.q}
            className="flex flex-col gap-1 rounded-[14px] bg-white px-3.5 py-[11px] lg:px-[18px] lg:py-3.5"
          >
            <dt className="text-sm font-black text-slate-900 lg:text-[15px]">
              <span aria-hidden="true" className="mr-2 text-(--door)">
                Q
              </span>
              {item.q}
            </dt>
            <dd className="text-[13px] leading-[1.75] text-slate-600 lg:text-sm">
              {item.a}
              {item.aByPhase && (
                <ByPhase
                  builtOn={builtOn}
                  before={item.aByPhase.before}
                  after={item.aByPhase.after}
                />
              )}
              {item.senpaiLink && (
                <>
                  <br />
                  <a
                    href="#senpai"
                    className="mt-0.5 inline-block font-bold text-(--door) underline underline-offset-[3px]"
                  >
                    先輩の紹介を見る →
                  </a>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-4">
        {/* イラストは PC 幅だけ。スマホ幅では案内を短くするため出さない */}
        <InlineSvg svg={svg} className="hidden w-full max-w-[230px] self-center lg:block" />
        <figure className="flex items-start gap-2.5 rounded-[14px] bg-white/55 px-3.5 py-3 lg:px-4 lg:py-3.5">
          <span
            aria-hidden="true"
            className="flex-none text-[30px] leading-[0.9] font-bold text-(--door)"
          >
            “
          </span>
          <span className="flex flex-col gap-1">
            <blockquote className="text-sm leading-[1.6] font-bold text-slate-900 lg:text-[15px]">
              {voice.quote}
            </blockquote>
            <figcaption className="text-xs text-slate-600">
              {voice.by}
              {voice.provisional && (
                <span className="ml-1 rounded-full bg-white px-2 py-px text-[10.5px] font-bold text-amber-700">
                  仮の文面
                </span>
              )}
            </figcaption>
          </span>
        </figure>
        <div className="flex flex-col gap-2.5">
          <Phased
            builtOn={builtOn}
            render={({ doorJoinSub }) => (
              <PillLink
                href={joinHref("door", door)}
                sub={doorJoinSub}
                main={DOOR_JOIN_LABELS[door]}
                tone="door"
                className="w-full lg:w-auto lg:self-start"
              />
            )}
          />
          <p className="flex gap-2 text-[12.5px] leading-[1.6] text-slate-600">
            <span className="flex-none rounded-md bg-white px-2 py-px text-[11px] font-black text-(--door)">
              今できること
            </span>
            <span>{DOOR_NOW}</span>
          </p>
          <a
            href={`#${FOUNDING_SECTION_ID}`}
            className="self-start text-[13px] font-bold text-(--door) underline underline-offset-[3px]"
          >
            運営にも関わってみたい人へ →
          </a>
        </div>
      </div>
    </div>
  );
}

function ForYou({ builtOn }: { builtOn: string }) {
  const doorSvgs = readDoorSvgs();
  return (
    <section id="for-you" className="relative scroll-mt-16 bg-brand-50">
      {/* ヒーローの「学環の人へ」「文系学部の人へ」のリンク先。DoorCards が URL の # を見て所属のカードを開く */}
      <span id="for-gakkan" className="absolute top-0 scroll-mt-16" />
      <span id="for-bunkei" className="absolute top-0 scroll-mt-16" />
      <div
        className={`${CONTAINER} flex flex-col gap-[22px] pt-14 pb-16 lg:gap-9 lg:pt-26 lg:pb-28`}
      >
        <SectionHeader
          label="For you"
          title="あなたは、どちら？"
          lead="理工系だけのサークルではありません。統計データサイエンス学環の人にも、文系学部の人にも、それぞれの入り口があります。"
        />
        <DoorCards
          panels={{
            gakkan: <DoorPanel door="gakkan" builtOn={builtOn} svg={doorSvgs.gakkan} />,
            bunkei: <DoorPanel door="bunkei" builtOn={builtOn} svg={doorSvgs.bunkei} />,
          }}
        />
      </div>
    </section>
  );
}

/* ── Every week（青山の定例） ───────────────────────── */

const PERIODS = ["1限", "2限", "3限", "4限", "5限"];

function EveryWeek() {
  return (
    <section className="bg-brand-50">
      <div className={`${CONTAINER} flex flex-col gap-6 pb-16 lg:gap-10 lg:py-28`}>
        <SectionHeader
          label="Every week"
          title={
            <>
              講義が終わったら、
              <br />
              そのまま青山で。
            </>
          }
          lead="2027年4月から、青山の教室で毎週、対面で集まります。相模原まで行かなくても、Digitart の活動に参加できます。曜日と時間は、2027年度の時間割が公開されたあとに決めます。"
        />

        {/* スマホ幅: 縦の時間割（5限の下に、放課後の定例が続く） */}
        <div className="flex reveal flex-col gap-2.5 lg:hidden">
          {PERIODS.map((period, i) => (
            <div key={period} className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3">
              <span className="text-right text-[13px] font-bold text-slate-500">{period}</span>
              {i < PERIODS.length - 1 ? (
                <span className="h-4 rounded-lg bg-slate-200" />
              ) : (
                <span className="flex h-11 items-center rounded-xl border-2 border-slate-300 bg-white px-3.5 text-sm font-bold text-slate-600">
                  5限の講義
                </span>
              )}
            </div>
          ))}
          <div className="grid grid-cols-[44px_minmax(0,1fr)] gap-3">
            <span />
            <span
              aria-hidden="true"
              className="flex items-center gap-2 pl-3.5 text-[13px] font-bold text-brand-800"
            >
              <span className="h-[26px] w-0.5 bg-brand-logo" />
              講義が終わったら、そのまま
            </span>
          </div>
          <div className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3">
            <span className="text-right text-[13px] font-black text-brand-800">放課後</span>
            <div className="flex flex-col gap-1 rounded-[18px] bg-brand-800 p-5 text-white shadow-[0_10px_28px_rgb(67_96_29/0.3)]">
              <span className="text-xs font-semibold tracking-[0.06em] text-brand-200">
                After class
              </span>
              <span className="text-xl font-black">Digitart 青山定例</span>
              <span className="text-xs text-brand-200">
                週1回・放課後（曜日は調整中）・青山キャンパスの教室
              </span>
            </div>
          </div>
        </div>

        {/* PC 幅: 横の時間割 */}
        <div className="hidden reveal grid-cols-[repeat(5,minmax(0,1fr))_40px_minmax(0,2.6fr)] items-center gap-3 lg:grid">
          {PERIODS.map((period) => (
            <div
              key={period}
              className="flex h-26 items-center justify-center rounded-[20px] bg-white text-[17px] font-bold text-slate-500"
            >
              {period}
            </div>
          ))}
          <div aria-hidden="true" className="text-center text-[22px] font-black text-brand-800">
            →
          </div>
          <div className="flex h-26 items-center justify-between gap-4 rounded-[20px] bg-brand-800 px-7 text-white shadow-[0_10px_30px_rgb(67_96_29/0.3)]">
            <div className="flex flex-col gap-1">
              <p className="text-[13px] font-semibold tracking-[0.08em] text-brand-200">
                After class
              </p>
              <p className="text-2xl font-black">Digitart 青山定例</p>
            </div>
            <p className="text-[13px] font-bold text-brand-200">毎週・曜日は調整中</p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3.5">
          {WEEKLY_FACTS.map((fact) => (
            <div
              key={fact.label}
              className="flex flex-col gap-1.5 rounded-[18px] bg-white p-4 lg:px-[22px] lg:py-5"
            >
              <dt className="text-[12.5px] font-bold text-brand-800">{fact.label}</dt>
              <dd className="flex flex-col gap-1.5">
                <span className="text-[15px] leading-normal font-black text-slate-900 lg:text-[17px]">
                  {fact.value}
                </span>
                <span className="text-[12.5px] text-slate-600">{fact.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ── Roadmap（1年目の流れ） ─────────────────────────── */

function Roadmap({ builtOn }: { builtOn: string }) {
  return (
    <section id="roadmap" className="scroll-mt-16 bg-aoyama-ground">
      <div className={`${CONTAINER} flex flex-col gap-6 pt-16 pb-10 lg:gap-11 lg:pt-28 lg:pb-18`}>
        <SectionHeader
          label="Roadmap"
          title={
            <>
              青山での1年目。
              <br />
              入学前から、青山祭まで。
            </>
          }
          lead="相模原で続けてきた「講座で学ぶ → チームでつくる → 学園祭で見せる」流れを、青山でも。すべて予定で、内容は青山キャンパスに合わせて決めていきます。"
        />
        {/* 6つの項目の上に横長のイラストを置く。縦に並ぶスマホ幅では合わないので出さない */}
        <InlineSvg svg={readRoadmapSvg()} className="-mb-6 hidden reveal lg:block" />
        <RoadmapTimeline builtOn={builtOn} />
        <div className="flex flex-col gap-3 rounded-[22px] bg-brand-50 px-5 py-5 lg:px-7 lg:py-6">
          <p className="text-sm font-black text-slate-900">
            5月以降の企画案
            <span className="ml-2.5 text-[12.5px] font-medium text-slate-600">
              青山キャンパスに合わせて決めます
            </span>
          </p>
          <ul className="flex flex-wrap gap-2">
            {PLAN_IDEAS.map((idea) => (
              <li
                key={idea}
                className="inline-flex min-h-9 items-center rounded-full bg-white px-4 text-sm font-bold text-slate-900"
              >
                {idea}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── Track record（相模原での実績・作品・卒業生） ─────────── */

function TrackRecord() {
  const statSvgs = readStatSvgs();
  return (
    <section id="track" className="bg-aoyama-ground">
      <div className={`${CONTAINER} flex flex-col gap-8 pt-16 pb-16 lg:gap-12 lg:pt-30 lg:pb-0`}>
        <SectionHeader
          label="Track Record"
          title={
            <>
              相模原で7年。
              <br />
              ゼロから、作品まで。
            </>
          }
          lead="2019年、相模原キャンパスで5人の勉強会として始まりました。プログラミングがはじめての状態から、学び、作品をつくり、学園祭で展示する。その積み重ねを、青山にも持ち込みます。"
        />
        <div className="flex flex-col gap-2.5 lg:gap-4">
          <dl className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
            {TRACK_RECORD.map((stat) => (
              <div
                key={stat.label}
                className="flex reveal flex-col gap-1.5 rounded-[22px] bg-white px-5 py-5 lg:px-[26px] lg:py-6"
              >
                <InlineSvg svg={statSvgs[stat.icon]} className="order-0 mb-1.5 w-14 lg:w-[76px]" />
                <dt className="order-2 text-sm font-bold text-slate-900 lg:text-[15px]">
                  {stat.label}
                </dt>
                <dd className="order-1 flex items-baseline gap-1 text-brand-800">
                  <span className="text-[44px] leading-none font-semibold lg:text-[60px]">
                    {stat.value}
                  </span>
                  <span className="text-base font-bold lg:text-[17px]">{stat.unit}</span>
                </dd>
                <dd className="order-3 text-[12.5px] leading-[1.6] text-slate-600">{stat.note}</dd>
              </div>
            ))}
          </dl>
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5 rounded-[18px] bg-white px-5 py-4 lg:px-[26px] lg:py-[18px]">
            <span className="text-[13px] font-bold tracking-[0.06em] text-brand-800">Alumni</span>
            <span className="text-[15px] font-black text-slate-900 lg:text-base">
              {ALUMNI_NOTE}
            </span>
          </p>
        </div>
        <div className="flex flex-col gap-5 rounded-[28px] bg-brand-50 p-4 lg:rounded-[36px] lg:p-9">
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-semibold text-brand-800">Works</p>
            <h3 className="text-[22px] leading-normal font-black text-slate-900 lg:text-[26px]">
              メンバーがつくった作品
            </h3>
            <p className="text-sm text-slate-600">ブラウザで、そのまま遊べます。</p>
          </div>
          <div className="grid gap-[18px] lg:grid-cols-2">
            {FEATURED_WORKS.map((work) => (
              <a
                key={work.url}
                href={work.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col gap-3.5 rounded-3xl bg-white px-3 pt-3 pb-5 transition-[translate,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgb(15_23_42/0.12)]"
              >
                <ImageWithFallback
                  src={work.image}
                  alt={`${work.title}の画面`}
                  width={1280}
                  height={720}
                  sizes="(min-width: 1024px) 600px, 100vw"
                  className="aspect-video w-full rounded-2xl bg-aoyama-ground object-cover"
                />
                <span className="flex flex-col gap-1.5 px-2">
                  <span className="text-xs font-semibold text-brand-800">
                    {work.kind} ／ {work.creator}
                  </span>
                  <span className="text-xl leading-[1.45] font-black text-slate-900 lg:text-[22px]">
                    {work.title}
                  </span>
                  <span className="text-sm leading-[1.8] text-slate-600">{work.desc}</span>
                  <span className="mt-1 inline-flex items-center gap-2.5 text-sm font-bold text-brand-800">
                    {work.action}
                    <span className="sr-only">（新しいタブで開きます）</span>
                    <ArrowCircle className="size-7 bg-brand-800 text-white" />
                  </span>
                </span>
              </a>
            ))}
          </div>
          <Link
            href="/about/works"
            className="inline-flex min-h-13 items-center gap-3.5 self-center rounded-full border-[1.5px] border-brand-200 bg-white py-2 pr-2 pl-6 text-[15px] font-bold text-brand-800"
          >
            ほかの作品も見る（作品一覧へ）
            <ArrowCircle className="size-9 bg-brand-800 text-white" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ── Members（相談できる先輩） ───────────────────────── */

function Members() {
  return (
    <section id="senpai" className="scroll-mt-16 bg-aoyama-ground">
      <div className={`${CONTAINER} flex flex-col gap-6 py-16 lg:gap-8 lg:py-28`}>
        <SectionHeader
          label="Members"
          title={
            <>
              こんな先輩が、
              <br />
              います。
            </>
          }
          lead="「この人に聞けばいい」がわかるように、役割で紹介します。質問は Discord で受け付けています。"
        />
        <SenpaiDeck avatar={<InlineSvg svg={readSenpaiSvg()} />} askHref={joinHref("senpai")} />
      </div>
    </section>
  );
}

/* ── Founding members（立ち上げメンバーの募集） ──────────── */

const FOUNDING_SECTION_ID = "launch";

function FoundingMembers() {
  return (
    <section id={FOUNDING_SECTION_ID} className="scroll-mt-16 bg-white">
      <div className={`${CONTAINER} py-14 lg:py-24`}>
        <div className="relative flex flex-col gap-[18px] border-t border-brand-200 pt-7 lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start lg:gap-16 lg:pt-12">
          {/* 2027年度だけの募集であることを、背景の大きな数字でも伝える */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 right-0 text-[64px] leading-none font-bold tracking-[-0.02em] text-transparent select-none [-webkit-text-stroke:1px_var(--color-brand-200)] lg:-top-6 lg:text-[132px]"
          >
            2027
          </span>
          <div className="relative flex flex-col gap-[18px]">
            <div className="flex flex-col gap-2">
              <Label>Founding members</Label>
              <h2 className="text-[26px] leading-[1.45] font-black tracking-[0.02em] text-slate-900 lg:text-4xl">
                青山支部を、
                <br />
                最初の数人で。
              </h2>
            </div>
            <p className="text-[15px] leading-loose text-slate-600 lg:text-base">
              2027年度、青山で最初の運営メンバーを数人探しています。週1回、青山の定例に来られる人なら、学部・学年・経験は問いません。
              <b className="text-slate-900">立ち上げに関われるのは、2027年度だけです。</b>
            </p>
          </div>
          <div className="relative flex flex-col gap-7 lg:pt-[72px]">
            <ol className="border-b border-brand-200">
              {FOUNDING_PROMISES.map((promise, i) => (
                <li
                  key={promise}
                  className="flex items-baseline gap-4 border-t border-brand-200 py-3.5 lg:py-4"
                >
                  <span
                    aria-hidden="true"
                    className="w-6 flex-none text-[13px] font-semibold text-brand-800"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-base font-bold text-slate-900">{promise}</span>
                </li>
              ))}
            </ol>
            <a
              href={FOUNDING_APPLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-15 items-center justify-between gap-[18px] self-start rounded-full border-[1.5px] border-brand-800 py-2 pr-2 pl-6 text-slate-900 transition-colors duration-300 hover:bg-brand-50"
            >
              <span className="flex flex-col leading-[1.35]">
                <span className="text-base font-black">まずは話を聞いてみる</span>
                <span className="text-xs font-bold text-slate-600">
                  オンライン説明会・30分（問い合わせフォームから）
                </span>
              </span>
              <span
                aria-hidden="true"
                className="flex size-11 flex-none items-center justify-center rounded-full border-[1.5px] border-brand-800 text-brand-800 transition-[background-color,color,translate] duration-300 group-hover:translate-x-[3px] group-hover:bg-brand-800 group-hover:text-white"
              >
                <ArrowRight className="size-4" strokeWidth={2.6} />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── First step（入会案内） ──────────────────────────── */

const JOIN_SECTION_ID = "join";

function FirstStep({ builtOn }: { builtOn: string }) {
  return (
    <section id={JOIN_SECTION_ID} className="bg-aoyama-ground">
      <div className={`${CONTAINER} pt-16 pb-28 lg:py-28`}>
        <div className="grid items-center gap-8 rounded-[28px] bg-brand-800 px-5 py-10 text-white lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 lg:rounded-[40px] lg:p-14">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2.5">
              <Label onDark>First step</Label>
              <h2 className="text-[28px] leading-[1.45] font-black tracking-[0.02em] lg:text-[44px]">
                <Phased builtOn={builtOn} render={({ joinTitle }) => joinTitle} />
              </h2>
            </div>
            <p className="text-[15px] leading-loose text-brand-100 lg:text-[15.5px]">
              合格したら、仮入会フォームから Discord
              に参加できます。4月に大学のメールで在学を確認して、そのまま入会できます。体験会の日程は、決まりしだい
              Discord でお知らせします。
            </p>
            <p className="text-[13px] text-brand-200">入会費1,000円のみ・年会費なし・掛け持ちOK</p>
            <InlineSvg svg={readJoinSvg()} className="mt-2 w-full max-w-80" />
          </div>
          <div className="flex flex-col gap-2.5">
            <p className="text-sm font-black">
              あなたの所属を選んで、仮入会
              <span className="mt-1 block text-[12.5px] font-medium text-brand-100">
                選んだ所属は、入会案内のページに伝わります
              </span>
            </p>
            {JOIN_AFFILIATIONS.map(({ aff, label }) => (
              <Link
                key={aff}
                href={joinHref("join", aff)}
                className="flex min-h-15 items-center justify-between gap-3 rounded-[18px] bg-white py-2 pr-2 pl-[22px] text-[15px] font-black text-slate-900 transition-transform duration-300 hover:-translate-y-0.5"
              >
                {label}
                <ArrowCircle className="size-10 bg-brand-800 text-white" />
              </Link>
            ))}
          </div>
        </div>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {RELATED_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-10 items-center border-b-[1.5px] border-brand-200 text-sm font-bold text-brand-800"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── ページ全体 ──────────────────────────────────── */

/** 青山強化宣言のページ。2027年度から青山キャンパスでも活動することを、青山の新入生に向けて伝える */
export function AoyamaPage() {
  // ページは静的に生成される。日付で変わる表示は、サーバーではビルドした日で描画し、閲覧した日で描き直す（ByPhase）
  const builtOn = todayInTokyo();

  return (
    <div className="overflow-x-clip bg-white [word-break:auto-phrase] text-slate-900">
      <Hero builtOn={builtOn} />
      <ForYou builtOn={builtOn} />
      <EveryWeek />
      <Roadmap builtOn={builtOn} />
      <TrackRecord />
      <Members />
      <FoundingMembers />
      <FirstStep builtOn={builtOn} />
      {/* sticky は自分の本来の位置より下には動かないため、ページの最後に置いて、そこまで画面の下に留める */}
      <StickyJoinCta hideWhileVisibleId={HERO_CTA_ID} hideAfterVisibleId={JOIN_SECTION_ID}>
        <Phased
          builtOn={builtOn}
          render={({ cta }) => (
            <PillLink
              href={ctaHref(cta, "sticky")}
              sub={cta.sub}
              main={cta.main}
              className="w-full shadow-[0_10px_28px_rgb(15_23_42/0.28)]"
            />
          )}
        />
      </StickyJoinCta>
    </div>
  );
}
