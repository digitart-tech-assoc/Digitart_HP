import "./aoyamaIllustrations.css";

import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";

import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { ByPhase } from "@/features/aoyama/components/ByPhase";
import { CampusIllustration } from "@/features/aoyama/components/CampusIllustration";
import { DoorCards } from "@/features/aoyama/components/DoorCards";
import { HeroStage } from "@/features/aoyama/components/HeroStage";
import { PauseOffscreenAnimations } from "@/features/aoyama/components/PauseOffscreenAnimations";
import { PopInRows } from "@/features/aoyama/components/PopInRows";
import { RoadmapTimeline } from "@/features/aoyama/components/RoadmapTimeline";
import { SenpaiDeck } from "@/features/aoyama/components/SenpaiDeck";
import { YearsSinceFounded } from "@/features/aoyama/components/YearsSinceFounded";
import {
  ALUMNI_NOTE,
  type Door,
  CURRENT_STUDENTS_NOTE,
  DOOR_FAQ,
  DOOR_LEADS,
  DOOR_NOW,
  DOOR_VOICES,
  FEATURED_WORKS,
  FOUNDING_APPLY_URL,
  FOUNDING_PROMISES,
  JOIN_AFFILIATIONS,
  JOIN_DEPARTMENT_OF,
  MEMBER_COUNT,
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
import { joinPageHref } from "@/lib/joinQuery";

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
  main: string;
  /** 濃い緑の面の上に置くときは light（白い面のボタン）。door は所属ごとの色（--door）で塗る */
  tone?: "dark" | "light" | "door";
  className?: string;
};

/** 大きなボタン。入会・応募など、このページで押してほしい操作に使う */
function PillLink({ href, main, tone = "dark", className = "" }: PillLinkProps) {
  const isExternal = /^https?:\/\//.test(href);
  const classes = `inline-flex min-h-15 items-center justify-between gap-4 rounded-full py-2 pr-2 pl-6 transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:outline-none ${
    {
      dark: "bg-brand-800 text-white shadow-[0_8px_22px_--alpha(var(--color-brand-800)/25%)]",
      light: "border-[1.5px] border-brand-200 bg-white text-brand-800",
      door: "bg-(--door) text-white shadow-[0_8px_22px_--alpha(var(--color-slate-900)/18%)]",
    }[tone]
  } ${className}`;
  const content = (
    <>
      <span className="text-base leading-[1.3] font-black">{main}</span>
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
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      {content}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}

type SectionHeaderProps = {
  title: React.ReactNode;
  lead?: React.ReactNode;
  onDark?: boolean;
};

/** セクションの見出し。PC 幅では見出しと説明文を左右に並べる */
function SectionHeader({ title, lead, onDark = false }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-3.5 lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end lg:gap-12">
      <h2
        className={`text-[28px] leading-[1.45] font-black tracking-[0.02em] lg:text-[44px] ${
          onDark ? "text-white" : "text-slate-900"
        }`}
      >
        {title}
      </h2>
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
const CONTAINER = "mx-auto max-w-7xl px-5 lg:px-10";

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
              好きなことを、
              <br />
              <span className="text-brand-800">青山で一緒に</span>。
            </h1>
            <p className="aoyama-lead text-sm leading-[1.85] font-medium text-slate-600 [transition-delay:1.05s] lg:max-w-[440px] lg:text-base lg:leading-[1.95]">
              コードを書く人も、企画やデザインが好きな人も。2027年4月から青山キャンパスでも毎週集まります。
            </p>
          </>
        }
        actions={
          <div className="flex flex-col gap-3.5 lg:items-start">
            <div className="aoyama-lead w-full [transition-delay:1.25s] lg:w-auto">
              <Phased
                builtOn={builtOn}
                render={({ cta }) => (
                  <PillLink href={cta.href} main={cta.main} className="w-full lg:w-auto" />
                )}
              />
            </div>
            {/* スマホ幅では、ボタンだけを残してイラストを広く見せる（所属への入り口はすぐ下の「あなたは、どちら？」にある） */}
            <div className="aoyama-lead hidden flex-wrap items-center gap-x-[18px] gap-y-1.5 text-sm font-bold [transition-delay:1.35s] lg:flex">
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
              className="aoyama-lead flex flex-col items-center gap-1 self-center pt-0.5 text-xs font-bold tracking-[0.2em] text-slate-500 [transition-delay:1.45s] lg:hidden"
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
  const lead = DOOR_LEADS[door];
  const voice = DOOR_VOICES[door];
  return (
    <div className="flex flex-col gap-4 rounded-[22px] bg-(--door-soft) px-3.5 py-4 lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start lg:gap-7 lg:rounded-[26px] lg:p-6">
      <p className="text-sm leading-[1.9] font-medium text-slate-900 lg:col-span-2 lg:text-base">
        {lead.text}
        {lead.byPhase && (
          <ByPhase builtOn={builtOn} before={lead.byPhase.before} after={lead.byPhase.after} />
        )}
        {lead.rest}
      </p>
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
        {!voice.provisional && (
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
              <figcaption className="text-xs text-slate-600">{voice.by}</figcaption>
            </span>
          </figure>
        )}
        <div className="flex flex-col gap-2.5">
          <PillLink
            href={joinPageHref(JOIN_DEPARTMENT_OF[door])}
            main={DOOR_JOIN_LABELS[door]}
            tone="door"
            className="w-full lg:w-auto lg:self-start"
          />
          <p className="flex gap-2 text-[12.5px] leading-[1.6] text-slate-600">
            <span className="flex-none rounded-md bg-white px-2 py-px text-xs font-black text-(--door) lg:text-[11px]">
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
        className={`${CONTAINER} flex flex-col gap-[22px] pt-16 pb-16 lg:gap-9 lg:pt-26 lg:pb-0`}
      >
        <SectionHeader
          title="あなたは、どちら？"
          lead="理工系だけのサークルではありません。統計データサイエンス学環の人にも、文系学部の人にも、それぞれの入り口があります。"
        />
        <DoorCards
          panels={{
            gakkan: <DoorPanel door="gakkan" builtOn={builtOn} svg={doorSvgs.gakkan} />,
            bunkei: <DoorPanel door="bunkei" builtOn={builtOn} svg={doorSvgs.bunkei} />,
          }}
        />
        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-4">
          <p className="text-sm font-bold text-slate-900 lg:text-base">{CURRENT_STUDENTS_NOTE}</p>
          {/* 学部を問わない案内なので、所属を選ぶ欄に送る */}
          <a
            href={`#${JOIN_SECTION_ID}`}
            className="inline-flex min-h-11 flex-none items-center rounded-full border-[1.5px] border-brand-800 bg-white px-5 text-sm font-bold text-brand-800 transition-colors duration-300 hover:bg-brand-100 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            仮入会する →
          </a>
        </div>
      </div>
    </section>
  );
}

/* ── Every week（青山の定例） ───────────────────────── */

const PERIODS = ["1限", "2限", "3限", "4限", "5限"];

/** 放課後の定例のカードが出るときに、後ろから飛び散る四角。置く場所（left・top）と飛ぶ向き（--sx・--sy） */
const FINALE_SPARKS = [
  "top-0 left-[8%] bg-brand-400 [--sx:-26px] [--sy:-44px]",
  "top-0 left-[34%] bg-brand-logo [--sx:-10px] [--sy:-58px]",
  "top-0 left-[62%] bg-brand-300 [--sx:12px] [--sy:-52px]",
  "top-0 left-[88%] bg-brand-500 [--sx:24px] [--sy:-40px]",
  "top-full left-[12%] bg-brand-300 [--sx:-22px] [--sy:34px]",
  "top-full left-[44%] bg-brand-500 [--sx:-4px] [--sy:44px]",
  "top-full left-[84%] bg-brand-logo [--sx:24px] [--sy:36px]",
];

function EveryWeek() {
  return (
    <section className="bg-brand-50">
      <div className={`${CONTAINER} flex flex-col gap-6 pb-16 lg:gap-10 lg:py-28`}>
        <SectionHeader
          title={
            <>
              講義が終わったら
              <br />
              そのまま青山で。
            </>
          }
          lead="2027年4月から、青山キャンパスで毎週、対面で集まります。曜日と時間は、2027年度の時間割が公開されたあとに決めます。"
        />

        {/* スマホ幅: 縦の時間割（5限の下に、放課後の定例が続く）。スクロールに合わせて1限から順に出し、最後に定例を大きく出す */}
        <PopInRows className="flex flex-col gap-2.5 lg:hidden">
          {PERIODS.map((period) => (
            <div key={period} className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3">
              <span className="aoyama-pop text-right text-[13px] font-bold text-slate-500">
                {period}
              </span>
              <span className="aoyama-pop flex h-7 items-center rounded-lg bg-slate-200 pl-3 text-xs font-bold text-slate-600">
                講義
              </span>
            </div>
          ))}
          <div className="grid grid-cols-[44px_minmax(0,1fr)] gap-3">
            <span />
            <span
              aria-hidden="true"
              className="aoyama-pop flex items-center gap-2 pl-3.5 text-[13px] font-bold text-brand-800"
            >
              <ArrowDown className="size-5 shrink-0" strokeWidth={3} />
              講義が終わったらそのまま
            </span>
          </div>
          <div className="aoyama-finale grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3">
            <span className="aoyama-pop text-right text-[13px] font-black text-brand-800">
              放課後
            </span>
            <div className="relative">
              <span aria-hidden="true" className="aoyama-finale-ring" />
              <span aria-hidden="true" className="aoyama-finale-ring" />
              {FINALE_SPARKS.map((spark) => (
                <span
                  key={spark}
                  aria-hidden="true"
                  className={`aoyama-finale-spark rounded-[3px] ${spark}`}
                />
              ))}
              <div className="aoyama-finale-card relative flex flex-col gap-1.5 rounded-[22px] bg-brand-800 px-5 py-5 text-white shadow-[0_14px_34px_--alpha(var(--color-brand-800)/38%)]">
                <span className="text-[13px] font-semibold tracking-[0.06em] text-brand-200">
                  After class
                </span>
                <span className="text-2xl leading-tight font-black">対面活動</span>
                <span className="text-xs leading-relaxed text-brand-200">
                  週1回・放課後（曜日は調整中）・青山キャンパスの教室
                </span>
              </div>
            </div>
          </div>
        </PopInRows>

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
          <div className="flex h-26 items-center justify-between gap-4 rounded-[20px] bg-brand-800 px-7 text-white shadow-[0_10px_30px_--alpha(var(--color-brand-800)/30%)]">
            <div className="flex flex-col gap-1">
              <p className="text-[13px] font-semibold tracking-[0.08em] text-brand-200">
                After class
              </p>
              <p className="text-2xl font-black">対面活動</p>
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
          title={
            <>
              青山での1年目。
              <br />
              入学前から青山祭まで。
            </>
          }
          lead="全部出る必要はありません。気になるイベントだけふらっと参加してみてください。相模原で続けてきた行事を青山でも開いていきます。"
        />
        {/* 6つの項目の上に横長のイラストを置く。縦に並ぶスマホ幅では合わないので出さない */}
        <InlineSvg svg={readRoadmapSvg()} className="-mb-6 hidden reveal lg:block" />
        <RoadmapTimeline builtOn={builtOn} />
        <div className="flex flex-col gap-3 rounded-[22px] bg-brand-50 px-5 py-5 lg:px-7 lg:py-6">
          <p className="text-sm font-black text-slate-900">
            たとえばこんな案があります
            <span className="ml-2.5 text-[12.5px] font-medium text-slate-600">5月の講座の案</span>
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

function TrackRecord({ builtOn }: { builtOn: string }) {
  const statSvgs = readStatSvgs();
  return (
    <section id="track" className="bg-aoyama-ground">
      <div className={`${CONTAINER} flex flex-col gap-7 pt-16 lg:gap-12 lg:pt-30`}>
        <SectionHeader
          title={
            <>
              5人の勉強会から、
              <br />
              {MEMBER_COUNT}人の集まりへ。
            </>
          }
          lead="2019年、5人の勉強会として始まりました。プログラミングがはじめての状態から、学び、作品をつくり、学園祭で展示する。その積み重ねを青山にも持ち込みます。"
        />
        <div className="flex flex-col gap-2.5 lg:gap-4">
          {/* スマホ幅では、イラストを縦に積むとカードが長くなりすぎるため、小さくして数字の右に置く。
              説明の行数が違っても4枚の高さがそろうよう、行の高さを同じにする */}
          <dl className="grid auto-rows-fr grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
            {TRACK_RECORD.map((stat) => (
              <div
                key={stat.label}
                className="relative flex reveal flex-col gap-1 rounded-[18px] bg-white p-4 lg:gap-1.5 lg:rounded-[22px] lg:px-[26px] lg:py-6"
              >
                <InlineSvg
                  svg={statSvgs[stat.icon]}
                  className="absolute top-3 right-3 order-0 w-9 max-[359px]:hidden lg:static lg:mb-1.5 lg:w-[76px]"
                />
                <dt className="order-2 text-[13px] font-bold text-slate-900 lg:text-[15px]">
                  {stat.label}
                </dt>
                <dd className="order-1 mb-1 flex items-baseline gap-1 text-brand-800 lg:mb-0">
                  <span className="text-[32px] leading-none font-semibold lg:text-[60px]">
                    {"value" in stat ? stat.value : <YearsSinceFounded builtOn={builtOn} />}
                  </span>
                  <span className="text-sm font-bold lg:text-[17px]">{stat.unit}</span>
                </dd>
                <dd className="order-3 text-xs leading-[1.6] text-slate-600 lg:text-[12.5px]">
                  {stat.note}
                </dd>
              </div>
            ))}
          </dl>
          <p className="rounded-[18px] bg-white px-[18px] py-4 text-sm font-black text-slate-900 lg:px-[26px] lg:py-[18px] lg:text-base">
            {ALUMNI_NOTE}
          </p>
        </div>
        {/* スマホ幅では背景の箱に入れず、セクションの地にそのまま並べる */}
        <div className="flex flex-col gap-4 lg:gap-5 lg:rounded-[36px] lg:bg-brand-50 lg:p-9">
          <div className="flex flex-col gap-1.5">
            <h3 className="text-xl leading-normal font-black text-slate-900 lg:text-[26px]">
              メンバーがつくった作品
            </h3>
            <p className="text-sm text-slate-600">やりたい人は、ここまでつくっています。</p>
          </div>
          {/* 相模原の作品は「こういうものがつくれる」という参考なので、画像は小さくして2つを横に並べる。
              PC 幅では、画像を左・説明を右に置いた横長のカードにする */}
          <div className="grid grid-cols-2 gap-2.5 lg:gap-[18px]">
            {FEATURED_WORKS.map((work) => (
              <a
                key={work.url}
                href={work.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col gap-2.5 rounded-[18px] bg-white px-2 pt-2 pb-3.5 transition-[translate,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_--alpha(var(--color-slate-900)/12%)] lg:flex-row lg:items-center lg:gap-5 lg:rounded-3xl lg:p-3 lg:pr-6"
              >
                <ImageWithFallback
                  src={work.image}
                  alt={`${work.title}の画面`}
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  sizes="(min-width: 1024px) 240px, 50vw"
                  className="aspect-video w-full rounded-xl bg-aoyama-ground object-cover lg:w-60 lg:flex-none lg:rounded-2xl"
                />
                <span className="flex flex-1 flex-col gap-1 px-1 lg:gap-1.5 lg:px-0">
                  <span className="text-[10.5px] font-semibold text-brand-800 lg:text-xs">
                    {work.kind} ／ {work.creator}
                  </span>
                  <span className="text-sm leading-[1.45] font-black text-slate-900 lg:text-lg">
                    {work.title}
                  </span>
                  <span className="text-xs leading-[1.7] text-slate-600 lg:text-[13px]">
                    {work.desc}
                  </span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-1 text-[13px] font-bold text-brand-800 lg:text-sm">
                    {work.action}
                    <span className="sr-only">（新しいタブで開きます）</span>
                    <ArrowCircle className="size-6 bg-brand-800 text-white lg:size-7" />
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
          title={<>先輩紹介</>}
          lead="青山の対面活動に来る先輩たちです。他にも様々な経験をもつ先輩がいます。オンラインで相談することもできます。"
        />
        <SenpaiDeck avatar={<InlineSvg svg={readSenpaiSvg()} />} askHref={joinPageHref()} />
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
            <h2 className="text-[26px] leading-[1.45] font-black tracking-[0.02em] text-slate-900 lg:text-4xl">
              青山支部の
              <br />
              立ち上げに参加する。
            </h2>
            <p className="text-[15px] leading-loose text-slate-600 lg:text-base">
              2027年度、青山で最初の運営メンバーを探しています。週1回、青山の定例に来られる人なら、学部・学年・経験は問いません。
              <b className="text-slate-900">立ち上げに関われるのは2027年度だけです。</b>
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
                  <span className="text-[15px] font-bold text-slate-900 lg:text-base">
                    {promise}
                  </span>
                </li>
              ))}
            </ol>
            <a
              href={FOUNDING_APPLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-15 w-full items-center justify-between gap-[18px] rounded-full border-[1.5px] border-brand-800 py-2 pr-2 pl-6 text-slate-900 transition-colors duration-300 hover:bg-brand-50 lg:w-auto lg:self-start"
            >
              <span className="text-base font-black">質問をする</span>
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

function FirstStep() {
  return (
    <section id={JOIN_SECTION_ID} className="scroll-mt-16 bg-brand-800 text-white">
      <div className={`${CONTAINER} py-16 lg:py-28`}>
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
          <div className="flex flex-col gap-4">
            <h2 className="text-[28px] leading-[1.45] font-black tracking-[0.02em] lg:text-[44px]">
              まずは
              <br />
              のぞいてみる。
            </h2>
            <p className="text-[14.5px] leading-loose text-brand-100 lg:text-[15.5px]">
              在学生は今日から、合格した人は入学前から、仮入会フォームでDiscordに参加できます。仮入会したら、すぐに先輩に相談できます。4月に大学のメールで在学を確認して、そのまま入会できます。体験会の日程は決まりしだい
              Discord でお知らせします。
            </p>
            <p className="text-[13px] text-brand-200">入会費1,000円のみ・年会費なし・掛け持ちOK</p>
            <InlineSvg svg={readJoinSvg()} className="mt-2 w-full max-w-[260px] lg:max-w-80" />
          </div>
          <div className="flex flex-col gap-2.5">
            <p className="text-sm font-black">あなたの所属を選んで、仮入会</p>
            {JOIN_AFFILIATIONS.map(({ aff, label }) => (
              <Link
                key={aff}
                href={joinPageHref(JOIN_DEPARTMENT_OF[aff])}
                className="flex min-h-15 items-center justify-between gap-3 rounded-[18px] bg-white py-2 pr-2 pl-[22px] text-[15px] font-black text-slate-900 transition-transform duration-300 hover:-translate-y-0.5"
              >
                {label}
                <ArrowCircle className="size-10 bg-brand-800 text-white" />
              </Link>
            ))}
          </div>
        </div>
        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 lg:mt-14">
          {RELATED_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-10 items-center border-b-[1.5px] border-brand-400 text-sm font-bold text-brand-100"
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
      <PauseOffscreenAnimations />
      <Hero builtOn={builtOn} />
      <ForYou builtOn={builtOn} />
      <EveryWeek />
      <Roadmap builtOn={builtOn} />
      <TrackRecord builtOn={builtOn} />
      <Members />
      <FoundingMembers />
      <FirstStep />
    </div>
  );
}
