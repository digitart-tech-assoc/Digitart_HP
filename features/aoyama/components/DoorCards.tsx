"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { type Door, DOORS, parseDoor } from "@/features/aoyama/data";

type DoorCardsProps = {
  /** 所属ごとのパネルの中身 */
  panels: Record<Door, React.ReactNode>;
  /** カードを開いたときに見えるイラスト */
  art: Record<Door, React.ReactNode>;
};

const CARDS: Record<
  Door,
  { title: string; question: string; promise: React.ReactNode; tagline: string; tone: string }
> = {
  gakkan: {
    title: "学環の1期生へ",
    question: "上級生がいなくても、大丈夫？",
    promise: (
      <>
        授業で学ぶ統計・Pythonを、
        <br />
        仲間と“動くもの”にする。
      </>
    ),
    tagline: "上級生がいなくても、先輩がいる。",
    tone: "[--door:var(--color-brand-800)] [--door-soft:var(--color-brand-100)]",
  },
  bunkei: {
    title: "文系学部のあなたへ",
    question: "理系じゃなくても、大丈夫？",
    promise: (
      <>
        未経験から、
        <br />
        AIで何かをつくってみたい人へ。
      </>
    ),
    tagline: "未経験から作品づくりまで、支えます。",
    tone: "[--door:var(--color-aoyama-bunkei)] [--door-soft:var(--color-aoyama-bunkei-soft)]",
  },
};

// ハイドレーションが終わったか。終わるまでは（JS が動かないときも）両方のパネルを見せる
const subscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/**
 * 「あなたは、どちら？」の所属のカード。押すとカードが裏返り、その所属の案内が開く。
 * ヒーローの「学環の人へ」などのリンク（#for-<所属>）と、外部からのリンク（?door=<所属>）で、最初に開く所属を選べる
 */
export function DoorCards({ panels, art }: DoorCardsProps) {
  const [door, setDoor] = useState<Door | null>(null);
  const hydrated = useHydrated();

  useEffect(() => {
    const sync = () => {
      const fromUrl = parseDoor(window.location.search, window.location.hash);
      if (fromUrl) setDoor(fromUrl);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-3 lg:flex-row lg:gap-5">
        {DOORS.map((d) => {
          const card = CARDS[d];
          const open = door === d;
          const dimmed = door !== null && !open;
          return (
            <button
              key={d}
              type="button"
              aria-expanded={hydrated ? open : true}
              aria-controls={`panel-${d}`}
              onClick={() => setDoor(open ? null : d)}
              className={`group h-[150px] w-full cursor-pointer rounded-[22px] transition-[opacity,filter] duration-400 perspective-[1200px] focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-4 focus-visible:outline-none lg:h-60 lg:flex-1 lg:rounded-[28px] ${card.tone} ${
                dimmed ? "opacity-45 grayscale-60" : ""
              }`}
            >
              <span
                className={`relative block size-full transition-transform duration-800 ease-[cubic-bezier(.3,1.3,.5,1)] transform-3d motion-reduce:transition-none ${
                  open ? "rotate-y-180" : "group-hover:-rotate-y-12"
                }`}
              >
                {/* 表（閉じているとき）。どちらも選んでいない間は、押せることが伝わるよう小さく揺らす */}
                <span
                  className={`absolute inset-0 flex flex-col items-center justify-center gap-1.5 rounded-[22px] bg-(--door) bg-[radial-gradient(circle_at_20%_20%,rgb(255_255_255/0.12)_0_18%,transparent_19%),radial-gradient(circle_at_80%_85%,rgb(255_255_255/0.1)_0_22%,transparent_23%)] text-white shadow-[0_18px_40px_-18px_rgb(15_23_42/0.5)] backface-hidden lg:gap-3 lg:rounded-[28px] ${
                    door === null ? "aoyama-wiggle" : ""
                  } ${d === "bunkei" ? "[animation-delay:1.5s]" : ""}`}
                >
                  <span className="text-[13px] font-bold tracking-[0.14em] opacity-80">
                    TAP TO OPEN
                  </span>
                  <span className="text-xl font-black lg:text-2xl">{card.title}</span>
                  <span className="text-[14.5px] font-bold opacity-90 lg:text-[17px]">
                    {card.question}
                  </span>
                </span>
                {/* 裏（開いたとき） */}
                <span className="absolute inset-0 flex rotate-y-180 items-center gap-3 rounded-[22px] border-3 border-(--door) bg-white px-4 py-3.5 text-left backface-hidden lg:gap-[18px] lg:rounded-[28px] lg:p-6">
                  <span className="w-[84px] flex-none lg:w-[150px]">{art[d]}</span>
                  <span className="flex flex-col gap-2">
                    <span className="self-start rounded-full bg-(--door-soft) px-2.5 py-1 text-xs font-black text-(--door)">
                      あなたのカード
                    </span>
                    <span className="text-[15.5px] leading-normal font-black text-slate-900 lg:text-[19px]">
                      {card.promise}
                    </span>
                    <span className="hidden text-[13.5px] font-black text-(--door) lg:block">
                      {card.tagline}
                    </span>
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {DOORS.map((d) => (
        <div
          key={d}
          id={`panel-${d}`}
          role="region"
          aria-label={d === "gakkan" ? "学環の人へ" : "文系学部の人へ"}
          hidden={hydrated && door !== d}
          className="aoyama-sheet-in"
        >
          {panels[d]}
        </div>
      ))}

      {door !== null && (
        <button
          type="button"
          onClick={() => setDoor(null)}
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border-[1.5px] border-slate-300 bg-white px-4 text-[13px] font-bold text-slate-600"
        >
          ↺ 選び直す・もう一方も見る
        </button>
      )}
    </div>
  );
}
