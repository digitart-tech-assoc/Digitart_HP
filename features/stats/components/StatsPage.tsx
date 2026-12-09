import Link from "next/link";

import { JoinUsSection } from "@/components/sections/JoinUsSection";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { AnimatedNumber } from "@/features/stats/components/AnimatedNumber";
import { PlayOnView } from "@/features/stats/components/PlayOnView";
import {
  ActivityTable,
  FacultyChart,
  GradeChart,
  MemberGrowthChart,
} from "@/features/stats/components/StatsCharts";
import { WeekSchedule } from "@/features/stats/components/WeekSchedule";
import { HIGHLIGHT_STATS, MEMBER_GROWTH, STATS_NOTES } from "@/features/stats/data";

/** 各セクションの見出しの上の「01 ／ メンバー数」。番号だけを等幅にする（日本語に font-mono は使わない） */
function SectionNumber({ num, children }: { num: string; children: React.ReactNode }) {
  return (
    <p className="text-[13px] text-brand-700">
      <span className="font-mono">{num}</span> ／ {children}
    </p>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[1.75rem] leading-normal font-bold text-slate-900 md:text-4xl">
      {children}
    </h2>
  );
}

function SectionLead({ children }: { children: React.ReactNode }) {
  return <p className="text-[15px] leading-[1.9] text-slate-600">{children}</p>;
}

export function StatsPage() {
  return (
    <div className="bg-white pt-20 [word-break:auto-phrase]">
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
              <li aria-current="page">活動データ</li>
            </ol>
          </nav>

          <div className="flex flex-col gap-6 pt-8 pb-10 md:pt-16 md:pb-12">
            <SectionLabel>Data</SectionLabel>
            <h1 className="text-4xl leading-[1.35] font-bold text-slate-900 motion-safe:animate-rise md:text-5xl lg:text-[3.5rem]">
              数字で見る Digitart
            </h1>
          </div>

          {/* Digitart の1週間 */}
          <PlayOnView className="play-fade flex flex-col gap-8 pt-6 pb-10 md:gap-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              <div className="flex flex-col gap-4">
                <h2 className="text-[15px] font-bold text-gray-600">Digitart の1週間</h2>
                <p className="text-[1.75rem] leading-[1.45] font-bold text-slate-900 md:text-[2.75rem]">
                  週2回はリアルで。
                  <br />
                  あとの時間は、だいたいDiscord。
                </p>
              </div>
              <p className="max-w-sm text-[15px] leading-[1.9] text-slate-700">
                対面で顔を合わせる日も、そうじゃない日も。空きコマの雑談から深夜や休日のゲームまで。日常の延長にコミュニティがあります。
              </p>
            </div>

            <WeekSchedule />

            <dl className="grid gap-6 border-t-[1.5px] border-slate-900 pt-8 lg:grid-cols-3 lg:gap-10">
              {HIGHLIGHT_STATS.map((stat, i) => (
                <div
                  key={stat.label}
                  className={`flex flex-col gap-1.5 ${i > 0 ? "border-t border-gray-300 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10" : ""}`}
                >
                  <dt className="order-2 font-bold text-slate-900">{stat.label}</dt>
                  <dd className="order-1 text-5xl leading-[1.1] font-bold tracking-tight whitespace-nowrap text-slate-900 md:text-[3.5rem]">
                    <AnimatedNumber value={stat.value} />
                    <span className="ml-1 text-xl">{stat.suffix}</span>
                  </dd>
                  <dd className="order-3 text-[13px] text-gray-600">{stat.note}</dd>
                </div>
              ))}
            </dl>
          </PlayOnView>
        </div>
      </section>

      {/* 01 メンバー数 */}
      <section className="px-6 py-20 md:py-30">
        <PlayOnView className="play-fade mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-3.5">
            <SectionNumber num="01">メンバー数</SectionNumber>
            <SectionHeading>
              たった{MEMBER_GROWTH.founded.count}人から、
              <br />
              {MEMBER_GROWTH.current.count}人のコミュニティへ。
            </SectionHeading>
            <SectionLead>
              設立時はわずか{MEMBER_GROWTH.founded.count}
              人だった小さな集まりが、今では{MEMBER_GROWTH.current.count}
              人のコミュニティに。同じ興味を持つ仲間が、年々増え続けています。
            </SectionLead>
          </div>
          <MemberGrowthChart />
        </PlayOnView>
      </section>

      {/* 02 活動量 */}
      <section className="bg-slate-50/60 px-6 py-20 md:py-30">
        <PlayOnView className="play-fade mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-3.5">
            <SectionNumber num="02">活動量</SectionNumber>
            <SectionHeading>
              全部追わなくていい。
              <br />
              好きな場所だけ、つまみ食い。
            </SectionHeading>
            <SectionLead>
              対面派も、オンライン専も、マイペース派も。活発な場所だからこそ、関わり方は自由。
            </SectionLead>
          </div>
          <ActivityTable />
        </PlayOnView>
      </section>

      {/* 03 所属学部 */}
      <section className="px-6 py-20 md:py-30">
        <PlayOnView className="play-fade mx-auto flex max-w-6xl flex-col gap-12">
          <div className="grid items-end gap-6 lg:grid-cols-2 lg:gap-20">
            <div className="flex flex-col gap-3.5">
              <SectionNumber num="03">所属学部</SectionNumber>
              <SectionHeading>
                理系が多め。でも、入り口は「知りたい」「話したい」でいい。
              </SectionHeading>
            </div>
            <SectionLead>
              理工・社情が中心ですが、文系も在籍中。作るだけでなく、知る・話すだけの参加も歓迎です。
            </SectionLead>
          </div>
          <FacultyChart />
          <p className="text-sm text-gray-600">
            端数処理のため、合計は100%になりません。理工学部・社会情報学部の色は、青山学院大学公式サイト「学部ナビ」の学部カラーに合わせています。
          </p>
        </PlayOnView>
      </section>

      {/* 04 学年 */}
      <section className="bg-slate-50/60 px-6 py-20 md:py-30">
        <PlayOnView className="play-fade mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-3.5">
            <SectionNumber num="04">学年</SectionNumber>
            <SectionHeading>
              主役は1・2年生。
              <br />
              入った瞬間から、ど真ん中。
            </SectionHeading>
            <SectionLead>
              メンバーの約6割が1・2年生。入ってすぐでも発言しやすく、同世代の仲間と一緒にゼロから挑戦できる環境です。
            </SectionLead>
          </div>
          <GradeChart />
        </PlayOnView>
      </section>

      {/* 注記 */}
      <section className="px-6 pt-16 pb-24 md:pb-30">
        <ol className="mx-auto flex max-w-6xl flex-col gap-1.5 text-[13px] leading-[1.8] text-gray-600">
          {STATS_NOTES.map((note, i) => (
            <li key={note}>
              注{i + 1}　{note}
            </li>
          ))}
        </ol>
      </section>

      <JoinUsSection />
    </div>
  );
}
