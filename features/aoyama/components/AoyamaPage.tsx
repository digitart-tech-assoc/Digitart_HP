import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";

import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { AlumniIllustration } from "@/features/aoyama/components/AlumniIllustration";
import { DoorTabs } from "@/features/aoyama/components/DoorTabs";
import { HeroStage } from "@/features/aoyama/components/HeroStage";
import { StickyJoinCta } from "@/features/aoyama/components/StickyJoinCta";
import {
  BUNKEI_FAQ,
  FEATURED_WORKS,
  FOUNDING_APPLY_URL,
  FOUNDING_ASKS,
  FOUNDING_GAINS,
  FOUNDING_SCHEDULE,
  GAKKAN_ARTICLES,
  getJoinCopy,
  JOIN_AFFILIATIONS,
  joinHref,
  type JoinCopy,
  PLAN_IDEAS,
  RELATED_LINKS,
  ROADMAP,
  SENPAI,
  TRACK_RECORD,
  TRUST_BADGES,
  WEEKLY_FACTS,
} from "@/features/aoyama/data";
import { CAMPUS_SVG, DECLARATION_TITLE_SVG } from "@/features/aoyama/illustrations";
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
  /** 濃い緑の面の上に置くときは light（白い面のボタン） */
  tone?: "dark" | "light";
  className?: string;
};

/** 補足つきの大きなボタン。入会・応募など、このページで押してほしい操作に使う */
function PillLink({ href, sub, main, tone = "dark", className = "" }: PillLinkProps) {
  const isExternal = /^https?:\/\//.test(href);
  const classes = `inline-flex min-h-15 items-center justify-between gap-4 rounded-full py-2 pr-2 pl-6 transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:outline-none ${
    tone === "dark"
      ? "bg-brand-800 text-white shadow-[0_8px_22px_rgb(67_96_29/0.25)]"
      : "border-[1.5px] border-brand-200 bg-white text-brand-800"
  } ${className}`;
  const content = (
    <>
      <span className="flex flex-col leading-[1.3]">
        <span
          className={`text-xs font-semibold ${tone === "dark" ? "text-brand-100" : "text-brand-800"}`}
        >
          {sub}
        </span>
        <span className="text-base font-black">{main}</span>
      </span>
      <ArrowCircle
        className={`size-11 ${tone === "dark" ? "bg-white text-brand-800" : "bg-brand-800 text-white"}`}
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

/** チェックの印つきの箇条書き */
function CheckList({ items, onDark = false }: { items: readonly string[]; onDark?: boolean }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => (
        <li
          key={item}
          className={`flex gap-2.5 text-sm leading-[1.8] lg:text-[15px] ${onDark ? "" : "text-slate-600"}`}
        >
          <Check
            aria-hidden="true"
            strokeWidth={3}
            className={`mt-[3px] size-5 flex-none ${onDark ? "text-brand-200" : "text-brand-logo"}`}
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** ページの横幅と左右の余白 */
const CONTAINER = "mx-auto max-w-7xl px-4 lg:px-10";

/* ── ヒーロー ──────────────────────────────────── */

function Hero({ copy }: { copy: JoinCopy }) {
  return (
    <>
      {/* 演出の有無を、ヒーローを描画する前に決める（features/aoyama/opening.ts） */}
      <script dangerouslySetInnerHTML={{ __html: HERO_MODE_SCRIPT }} />
      <HeroStage
        title={
          <span className="block" dangerouslySetInnerHTML={{ __html: DECLARATION_TITLE_SVG }} />
        }
        illustration={
          <div
            role="img"
            aria-label="真っ白な青山の街並みの中で、青山キャンパスの校舎だけが色づくイラスト"
            className="aoyama-kv [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: CAMPUS_SVG }}
          />
        }
        lead={
          <>
            <h1 className="aoyama-lead text-[34px] leading-[1.32] font-black tracking-[0.02em] text-slate-900 [transition-delay:0.85s] lg:text-[54px]">
              青山の、
              <br />
              <span className="text-brand-800">最初のメンバー</span>へ。
            </h1>
            <p className="aoyama-lead max-w-[500px] text-sm leading-[1.95] font-medium text-slate-600 [transition-delay:1.05s] lg:max-w-[440px] lg:text-base">
              授業で学ぶ統計・Pythonを、仲間と“動くもの”にする場所。2027年春、Digitart
              テクノロジー愛好会は青山キャンパスで活動を始めます。プログラミング未経験の人も、文系の人も。
            </p>
          </>
        }
        actions={
          <div className="flex flex-col items-start gap-3.5">
            <PillLink href={joinHref("hero")} sub={copy.ctaSub} main={copy.ctaMain} />
            <div className="flex flex-wrap items-center gap-x-[18px] gap-y-1.5 text-sm font-bold">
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
          </div>
        }
      />
    </>
  );
}

/* ── For you（所属ごとの入り口） ─────────────────────── */

function GakkanPanel() {
  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <div className="flex flex-col gap-[18px] lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-4">
          <p className="text-sm font-bold text-brand-800">統計データサイエンス学環の1期生へ</p>
          <h3 className="text-[25px] leading-normal font-black text-slate-900 lg:text-[34px]">
            授業で学ぶ統計・Pythonを、
            <br />
            <span className="text-brand-800">仲間と“動くもの”にする。</span>
          </h3>
          <CheckList
            items={[
              "上級生のいない学環でも、統計や機械学習を経験した相模原の先輩に相談できます。",
              "データ分析・可視化・機械学習を使った作品を、チームでつくります。",
              "つくったものは、そのままポートフォリオになります。",
            ]}
          />
          <a
            href="#senpai"
            className="inline-flex min-h-11 items-center gap-2.5 self-start border-b-2 border-brand-200 text-sm font-bold text-brand-800"
          >
            相談できる先輩：講座担当のくろむ・みぎ
            <ArrowCircle className="size-[26px] bg-brand-200 text-brand-800" />
          </a>
        </div>
        <div className="flex flex-col gap-2.5 rounded-[26px] bg-brand-800 p-[22px] text-white lg:p-[30px]">
          <span className="text-[13px] font-semibold text-brand-200">
            Applied session ／ 2027年5月〜（予定）
          </span>
          <span className="text-xl leading-normal font-black lg:text-2xl">
            学環の授業の、応用会。
          </span>
          <span className="text-[14.5px] leading-[1.9] text-brand-100">
            講義で扱った手法を、実データやアプリで試します。答えを写す場ではなく、自分の手でつくる場です。
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-sm font-black text-slate-900">統計・機械学習を扱う先輩たちの記事</p>
        <div className="grid gap-3 lg:grid-cols-2">
          {GAKKAN_ARTICLES.map((article) => (
            <Link
              key={article.href}
              href={article.href}
              className="flex flex-col gap-2 rounded-[20px] bg-white p-[22px] transition-[translate,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgb(15_23_42/0.12)]"
            >
              <span className="text-xs font-semibold text-brand-800">Column</span>
              <span className="text-[17px] leading-normal font-black text-slate-900">
                {article.title}
              </span>
              <span className="text-[13.5px] leading-[1.8] text-slate-600">{article.desc}</span>
              <span className="mt-1 inline-flex items-center gap-2 text-[13px] font-bold text-brand-800">
                読む
                <ArrowCircle className="size-6 bg-brand-800 text-white" />
              </span>
            </Link>
          ))}
        </div>
      </div>
      <PillLink
        href={joinHref("door", "gakkan")}
        sub="所属は入力済み・入学前（合格後）からOK"
        main="学環の人として仮入会する"
        className="self-start"
      />
    </div>
  );
}

function BunkeiPanel() {
  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <div className="flex flex-col gap-[18px] lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-4">
          <p className="text-sm font-bold text-brand-800">青山の文系学部のあなたへ</p>
          <h3 className="text-[25px] leading-normal font-black text-slate-900 lg:text-[34px]">
            未経験から、
            <br />
            <span className="text-brand-800">AIで何かをつくってみたい人へ。</span>
          </h3>
          <p className="text-base leading-[1.8] font-black text-slate-900 lg:text-[17px]">
            未経験から作品づくりまで、私たちが支えます。
          </p>
          <CheckList
            items={[
              "つくれるもの：生成AIを使ったアプリや、自分のWebページ。",
              "コード以外の役割：デザイン・企画・広報からでも、プロダクトづくりに関われます。",
              "就活で話せる経験：仲間とつくりきった実績が残ります。",
            ]}
          />
        </div>
        <div className="flex flex-col gap-2.5">
          {BUNKEI_FAQ.map((item, i) => (
            <details
              key={item.q}
              open={i === 0}
              className="group rounded-[18px] bg-white px-5 py-1"
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 text-base font-black text-slate-900 [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="text-xl font-bold text-brand-300">
                  Q.
                </span>
                {item.q}
              </summary>
              <p className="flex gap-2.5 pb-[18px] text-[14.5px] leading-[1.85] text-slate-600">
                <span aria-hidden="true" className="font-bold text-brand-800">
                  A.
                </span>
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
      <PillLink
        href={joinHref("door", "bunkei")}
        sub="所属は入力済み・入学前（合格後）からOK"
        main="文系学部の人として仮入会する"
        className="self-start"
      />
    </div>
  );
}

function ForYou() {
  return (
    <section id="for-you" className="relative scroll-mt-16 bg-brand-50">
      {/* ヒーローの「学環の人へ」「文系学部の人へ」のリンク先。DoorTabs が URL の # を見て所属を切り替える */}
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
        <DoorTabs panels={{ gakkan: <GakkanPanel />, bunkei: <BunkeiPanel /> }} />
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

function Roadmap() {
  return (
    <section className="bg-aoyama-ground">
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
        <div className="relative">
          {/* 時間の流れを表す線。スマホ幅では縦、PC 幅では横 */}
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[8px] w-0.5 bg-gradient-to-b from-brand-logo to-brand-200 lg:right-0 lg:bottom-auto lg:left-[9px] lg:h-0.5 lg:w-auto lg:bg-gradient-to-r"
          />
          <ol className="relative grid gap-7 lg:grid-cols-6 lg:gap-6">
            {ROADMAP.map((step, i) => (
              <li
                key={step.when}
                className="relative flex flex-col gap-1.5 pl-9 lg:gap-2.5 lg:pt-[34px] lg:pl-0"
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-0.5 left-0 size-[18px] rotate-45 rounded-md shadow-[0_0_0_6px_var(--color-aoyama-ground)] lg:top-0 ${
                    i === ROADMAP.length - 1 ? "bg-brand-800" : "bg-brand-logo"
                  }`}
                />
                <p className="flex items-baseline gap-2.5 lg:flex-col lg:gap-2.5">
                  <span className="text-xl font-bold text-brand-800 lg:text-[22px]">
                    {step.when}
                  </span>
                  <span className="text-[12.5px] font-bold text-brand-800">{step.tag}</span>
                </p>
                <span className="text-base leading-normal font-black text-slate-900 lg:text-[17px]">
                  {step.title}
                </span>
                <span className="text-[13.5px] leading-[1.8] text-slate-600">{step.desc}</span>
              </li>
            ))}
          </ol>
        </div>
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
  return (
    <section id="track" className="bg-aoyama-ground">
      <div className={`${CONTAINER} flex flex-col gap-8 pt-16 lg:gap-12 lg:pt-30`}>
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
        <dl className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
          {TRACK_RECORD.map((stat) => (
            <div
              key={stat.label}
              className="flex reveal flex-col gap-1.5 rounded-[22px] bg-white px-5 py-5 lg:px-[26px] lg:py-6"
            >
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
      </div>

      <div className={`${CONTAINER} pt-12 pb-16 lg:pb-30`}>
        <div className="grid reveal items-center gap-8 overflow-clip rounded-[28px] bg-brand-900 px-6 py-10 text-white lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-10 lg:rounded-[40px] lg:px-16 lg:py-14">
          <div className="flex flex-col gap-[22px]">
            <div className="flex flex-col gap-2.5">
              <Label onDark>Alumni</Label>
              <h2 className="text-[28px] leading-[1.45] font-black tracking-[0.02em] lg:text-[44px]">
                卒業生は、
                <br />
                IT・コンサルの現場へ。
              </h2>
            </div>
            <p className="text-[15px] leading-loose text-brand-100 lg:text-base">
              相模原で手を動かし、作品をつくってきた卒業生が、IT企業やインターネットインフラ企業、コンサルティングファームなどで活躍しています。学部や経験に関係なく、ここで身につけたものは卒業後にもつながっていきます。
            </p>
            <ul className="flex flex-wrap gap-2.5">
              {["IT企業", "コンサルティングファーム"].map((label, i) => (
                <li
                  key={label}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white/10 px-[18px] text-sm font-bold"
                >
                  <span
                    aria-hidden="true"
                    className={`size-2 rotate-45 rounded-[2px] ${i === 0 ? "bg-brand-300" : "bg-brand-100"}`}
                  />
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex justify-center">
            <AlumniIllustration />
          </div>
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
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          {SENPAI.map((senpai) => (
            <article
              key={senpai.name}
              className="flex reveal flex-col gap-4 rounded-[28px] border border-slate-200 bg-white p-6 lg:p-7"
            >
              <div className="flex items-center gap-3.5">
                {/* アイコンのイラストができるまでは、名前の頭文字を表示する */}
                <span
                  aria-hidden="true"
                  className="flex size-[72px] flex-none items-center justify-center rounded-full bg-brand-50 text-2xl font-black text-brand-800"
                >
                  {senpai.name.slice(0, 1)}
                </span>
                <div className="flex flex-col gap-1">
                  <p className="text-[13px] font-bold text-brand-800">{senpai.role}</p>
                  <h3 className="text-2xl leading-tight font-black text-slate-900">
                    {senpai.name}
                  </h3>
                </div>
              </div>
              <dl>
                {[
                  { label: "所属", value: senpai.faculty },
                  { label: "得意", value: senpai.skill },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 border-t border-slate-200 py-2.5"
                  >
                    <dt className="text-[12.5px] font-bold text-slate-600">{row.label}</dt>
                    <dd className="text-sm font-bold text-slate-900">{row.value}</dd>
                  </div>
                ))}
                <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 border-t border-slate-200 py-2.5">
                  <dt className="text-[12.5px] font-bold text-slate-600">作品</dt>
                  <dd className="text-sm font-bold">
                    <Link
                      href={senpai.work.href}
                      className="inline-flex items-center gap-2 text-brand-800"
                    >
                      {senpai.work.title}
                      <ArrowCircle className="size-[22px] bg-brand-200 text-brand-800" />
                    </Link>
                  </dd>
                </div>
              </dl>
              {senpai.quote && (
                <p className="rounded-2xl bg-brand-50 px-[18px] py-4 text-[14.5px] leading-[1.9] text-slate-600">
                  「{senpai.quote}」
                </p>
              )}
            </article>
          ))}
        </div>
        <ul className="flex flex-wrap gap-2">
          {TRUST_BADGES.map((badge) => (
            <li
              key={badge}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-slate-900"
            >
              <span aria-hidden="true" className="size-2 rotate-45 rounded-[2px] bg-brand-logo" />
              {badge}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── Founding members（立ち上げメンバーの募集） ──────────── */

function FoundingMembers() {
  return (
    <section id="launch" className="bg-white">
      <div className={`${CONTAINER} py-16 lg:py-28`}>
        <div className="flex flex-col gap-7 rounded-[28px] bg-brand-900 px-5 py-10 text-white lg:gap-9 lg:rounded-[40px] lg:p-16">
          <SectionHeader
            onDark
            label="Founding members"
            title={
              <>
                青山支部を、
                <br />
                一緒に立ち上げる。
              </>
            }
            lead={
              <>
                <b className="text-white">
                  2027年度のうちに、青山のメンバーで運営する支部をつくります。
                </b>
                学環の人には「1期生として、課程の文化をつくる」。文系学部の人には「テック系の組織を、ゼロから立ち上げる」。2027年度にしかない募集です。プログラミングの経験は問いません。
              </>
            }
          />
          <div className="grid gap-3.5 lg:grid-cols-2 lg:gap-5">
            {[
              { title: "お願いしたいこと", items: FOUNDING_ASKS },
              { title: "得られること", items: FOUNDING_GAINS },
            ].map((group) => (
              <div
                key={group.title}
                className="flex flex-col gap-3.5 rounded-3xl bg-white/10 p-5 lg:p-7"
              >
                <h3 className="text-sm font-black text-brand-200">{group.title}</h3>
                <CheckList items={group.items} onDark />
              </div>
            ))}
          </div>
          <ol className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {FOUNDING_SCHEDULE.map((step) => (
              <li
                key={step.when}
                className="flex flex-col gap-1 rounded-2xl bg-white/10 px-[18px] py-4"
              >
                <span className="text-[15px] font-bold text-brand-200">{step.when}</span>
                <span className="text-sm leading-[1.6] font-bold">{step.what}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <PillLink
              href={FOUNDING_APPLY_URL}
              tone="light"
              sub="カジュアル面談から・選考ではありません"
              main="立ち上げメンバーに応募する"
            />
            <p className="text-[13.5px] leading-[1.8] text-brand-100">
              経験ではなく、意欲で選びます。一般会員からも、いつでも加われます。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── First step（入会案内） ──────────────────────────── */

const JOIN_SECTION_ID = "join";

/** ヒーローのイラスト（campus.svg）の元データ */
const PLATEAU_DATASET_URL = "https://www.geospatial.jp/ckan/dataset/plateau-13113-shibuya-ku-2025";

function FirstStep({ copy }: { copy: JoinCopy }) {
  return (
    <section id={JOIN_SECTION_ID} className="bg-aoyama-ground">
      <div className={`${CONTAINER} pt-16 pb-28 lg:py-28`}>
        <div className="grid items-center gap-8 rounded-[28px] bg-brand-800 px-5 py-10 text-white lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 lg:rounded-[40px] lg:p-14">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2.5">
              <Label onDark>First step</Label>
              <h2 className="text-[28px] leading-[1.45] font-black tracking-[0.02em] lg:text-[44px]">
                {copy.joinTitle}
              </h2>
            </div>
            <p className="text-[15px] leading-loose text-brand-100 lg:text-[15.5px]">
              合格したら、仮入会フォームから Discord
              に参加できます。4月に大学のメールで在学を確認して、そのまま入会できます。体験会の日程は、決まりしだい
              Discord でお知らせします。
            </p>
            <p className="text-[13px] text-brand-200">入会費1,000円のみ・年会費なし・掛け持ちOK</p>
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
        {/* PLATEAU のサイトポリシーで、出典と加工したことの記載が求められている */}
        <p className="mt-6 text-xs leading-[1.8] text-slate-600">
          ページ上部の街並みのイラストは、
          <a
            href={PLATEAU_DATASET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            3D都市モデル（Project PLATEAU）渋谷区（2025年度）
          </a>
          を加工して作成
        </p>
      </div>
    </section>
  );
}

/* ── ページ全体 ──────────────────────────────────── */

/** 青山強化宣言のページ。2027年度から青山キャンパスでも活動することを、青山の新入生に向けて伝える */
export function AoyamaPage() {
  // ページは静的に生成されるため、ビルドした日で文言を決める（features/aoyama/data.ts の getJoinCopy）
  const copy = getJoinCopy(todayInTokyo());

  return (
    <div className="overflow-x-clip bg-white [word-break:auto-phrase] text-slate-900">
      <Hero copy={copy} />
      <ForYou />
      <EveryWeek />
      <Roadmap />
      <TrackRecord />
      <Members />
      <FoundingMembers />
      <FirstStep copy={copy} />
      {/* sticky は自分の本来の位置より下には動かないため、ページの最後に置いて、そこまで画面の下に留める */}
      <StickyJoinCta hideWhenVisibleId={JOIN_SECTION_ID}>
        <PillLink
          href={joinHref("sticky")}
          sub={copy.ctaSub}
          main={copy.ctaMain}
          className="w-full shadow-[0_10px_28px_rgb(15_23_42/0.28)]"
        />
      </StickyJoinCta>
    </div>
  );
}
