import { PlayOnView } from "@/features/stats/components/PlayOnView";
import { WEEKDAYS, WEEKLY_MEETUP } from "@/features/stats/data";

/** 対面活動の日のイラスト（夜に机を囲む 2 人） */
function MeetupIllustration() {
  return (
    <svg
      viewBox="0 0 140 130"
      aria-hidden="true"
      className="w-12 shrink-0 fill-none stroke-slate-900 md:w-full md:max-w-35"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M112 22a12 12 0 1 1-10-12 10 10 0 0 0 10 12Z" className="fill-amber-300" />
      <circle cx="44" cy="58" r="12" className="fill-white" />
      <path d="M24 96c2-16 10-24 20-24s18 8 20 24" className="fill-brand" />
      <circle cx="98" cy="58" r="12" className="fill-white" />
      <path d="M78 96c2-16 10-24 20-24s18 8 20 24" className="fill-brand-400" />
      <path d="M14 98h112" />
      <rect x="52" y="80" width="36" height="22" rx="3" className="fill-white" />
      <path d="M60 88l5 4-5 4M70 96h10" strokeWidth={2} className="stroke-brand-600" />
    </svg>
  );
}

/** Discord でやりとりする日のイラスト（吹き出し） */
function ChatIllustration({ delay }: { delay: number }) {
  return (
    <svg
      viewBox="0 0 90 70"
      aria-hidden="true"
      className="play-pop w-12 shrink-0 md:w-19"
      style={{ transitionDelay: `${delay}s` }}
    >
      <path
        d="M12 8h66a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8H34l-14 12V50h-8a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8Z"
        className="fill-white stroke-slate-900"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <circle cx="32" cy="29" r="4" className="fill-brand-600" />
      <circle cx="45" cy="29" r="4" className="fill-brand" />
      <circle cx="58" cy="29" r="4" className="fill-brand-400" />
    </svg>
  );
}

/**
 * 「Digitart の1週間」の曜日ごとの過ごし方。
 * スマホでは 1 行に 1 曜日、md 以上では 7 列に並べる。
 * 吹き出しは、画面に入ったときに曜日の順に 1 回だけ出す（繰り返すと本文を読む邪魔になるため）
 */
export function WeekSchedule() {
  return (
    <PlayOnView>
      <ul className="grid gap-2 md:grid-cols-7 md:gap-3" aria-label="Digitart の1週間">
        {WEEKDAYS.map((day, i) => {
          const isMeetup = WEEKLY_MEETUP.days.includes(day);
          return (
            <li key={day} className="flex items-center gap-4 md:flex-col md:gap-3">
              <p
                className={`w-6 text-center text-lg font-bold md:w-auto ${isMeetup ? "text-slate-900" : "text-gray-600"}`}
              >
                {day}
              </p>
              <div
                className={`flex flex-1 items-center gap-4 rounded-2xl px-4 py-2 md:h-45 md:w-full md:flex-none md:flex-col md:justify-center md:gap-2 md:rounded-[20px] md:p-3 ${isMeetup ? "bg-brand-50" : "bg-slate-50"}`}
              >
                {isMeetup ? <MeetupIllustration /> : <ChatIllustration delay={0.2 + i * 0.08} />}
                <p
                  className={`text-[13px] md:text-center ${isMeetup ? "font-bold text-brand-800" : "font-medium text-gray-600"}`}
                >
                  {isMeetup ? `対面 ${WEEKLY_MEETUP.start}〜` : "Discord"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </PlayOnView>
  );
}
