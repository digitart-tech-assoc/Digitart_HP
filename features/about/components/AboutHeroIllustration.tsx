import { InlineLogo } from "@/components/ui/InlineLogo";

// SVG の要素は既定では原点（左上）を基準に変形するため、自分の形の中心・下端を基準にする
const SPIN = "[transform-box:fill-box] origin-center";
const FLOAT_6S = "motion-safe:animate-[about-float_6s_ease-in-out_infinite]";
const FLOAT_6_5S = "motion-safe:animate-[about-float_6.5s_ease-in-out_infinite]";
const FLOAT_7S = "motion-safe:animate-[about-float_7s_ease-in-out_infinite]";
const FLOAT_REVERSE_5S = "motion-safe:animate-[about-float-reverse_5s_ease-in-out_infinite]";
const FLOAT_REVERSE_6S = "motion-safe:animate-[about-float-reverse_6s_ease-in-out_infinite]";

/**
 * About ページのヒーローのイラスト。ロゴのまわりに、活動分野（コード・ゲーム・データ・メッセージ）の図を浮かべる。
 * ロゴは SVG の中に描き直さず、正本（public/images）を InlineLogo で重ねる
 */
export function AboutHeroIllustration() {
  return (
    <div
      role="img"
      aria-label="Digitart のロゴのまわりに、コード、ゲーム、グラフ、メッセージのイラストが浮かんでいる"
      className="relative mx-auto w-full max-w-[560px]"
    >
      <svg viewBox="0 0 540 480" aria-hidden="true" className="h-auto w-full">
        <g className={`${SPIN} motion-safe:animate-[spin_60s_linear_infinite]`}>
          <circle
            cx="270"
            cy="250"
            r="190"
            fill="none"
            strokeWidth="1.5"
            strokeDasharray="4 10"
            className="stroke-slate-300"
          />
          <circle cx="460" cy="250" r="6" className="fill-brand" />
        </g>
        <circle cx="270" cy="250" r="128" className="fill-brand-50" />

        {/* コードエディタ */}
        <g className={FLOAT_REVERSE_5S}>
          <rect
            x="18"
            y="36"
            width="200"
            height="128"
            rx="14"
            strokeWidth="2"
            className="fill-white stroke-slate-900"
          />
          <circle cx="38" cy="56" r="4" className="fill-red-400" />
          <circle cx="52" cy="56" r="4" className="fill-amber-400" />
          <circle cx="66" cy="56" r="4" className="fill-brand" />
          <rect x="36" y="80" width="70" height="8" rx="4" className="fill-brand" />
          <rect x="114" y="80" width="80" height="8" rx="4" className="fill-slate-200" />
          <rect x="52" y="100" width="110" height="8" rx="4" className="fill-slate-300" />
          <rect x="52" y="120" width="60" height="8" rx="4" className="fill-brand-700" />
          <rect
            x="118"
            y="118"
            width="3"
            height="13"
            className="fill-slate-900 motion-safe:animate-[about-blink_1s_steps(1)_infinite]"
          />
          <rect x="36" y="140" width="40" height="8" rx="4" className="fill-slate-200" />
        </g>

        {/* ゲームコントローラー */}
        <g className={FLOAT_7S}>
          <rect x="370" y="52" width="140" height="74" rx="37" className="fill-slate-900" />
          <path
            d="M405 80v18M396 89h18"
            strokeWidth="4"
            strokeLinecap="round"
            className="stroke-white"
          />
          <circle cx="470" cy="80" r="7" className="fill-brand" />
          <circle cx="486" cy="98" r="7" className="fill-brand-300" />
        </g>

        {/* 棒グラフ */}
        <g className={FLOAT_6_5S}>
          <rect
            x="28"
            y="330"
            width="150"
            height="110"
            rx="14"
            strokeWidth="2"
            className="fill-white stroke-slate-900"
          />
          <g className="origin-bottom [transform-box:fill-box] motion-safe:animate-[about-bar-grow_4s_ease-in-out_infinite_alternate]">
            <rect x="50" y="370" width="18" height="50" rx="3" className="fill-brand-200" />
            <rect x="78" y="355" width="18" height="65" rx="3" className="fill-brand-300" />
            <rect x="106" y="380" width="18" height="40" rx="3" className="fill-brand-200" />
            <rect x="134" y="345" width="18" height="75" rx="3" className="fill-brand-700" />
          </g>
        </g>

        {/* 吹き出し */}
        <g className={FLOAT_REVERSE_6S}>
          <path
            d="M350 350h150a16 16 0 0 1 16 16v38a16 16 0 0 1-16 16h-110l-22 18v-18h-18a16 16 0 0 1-16-16v-38a16 16 0 0 1 16-16Z"
            className="fill-brand"
          />
          <text
            x="425"
            y="392"
            textAnchor="middle"
            fontSize="17"
            fontWeight="700"
            className="fill-slate-900 font-sans"
          >
            Hello, world!
          </text>
        </g>

        <path
          d="M300 40l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z"
          className={`fill-brand ${SPIN} motion-safe:animate-[spin_8s_linear_infinite]`}
        />
        <path d="M250 440l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5Z" className="fill-slate-900" />
      </svg>

      {/* 中央の円（cx=270, cy=250 / 540×480）にロゴを重ねる */}
      <div className="absolute top-[52%] left-1/2 w-[34%] -translate-x-1/2 -translate-y-1/2">
        <InlineLogo className={`aspect-square ${FLOAT_6S}`} />
      </div>
    </div>
  );
}
