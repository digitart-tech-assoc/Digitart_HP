"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { type Door, DOORS, parseDoor } from "@/features/aoyama/data";

type DoorCardsProps = {
  /** 所属ごとのパネルの中身 */
  panels: Record<Door, React.ReactNode>;
  /** カードのすぐ下に置く補足。案内の下に置くと、高さをそろえるための余白で離れて見えるため、ここに入れる */
  note: React.ReactNode;
};

const CARDS: Record<
  Door,
  {
    title: string;
    question: React.ReactNode;
    promise: React.ReactNode;
    label: string;
    tone: string;
  }
> = {
  gakkan: {
    title: "学環の1期生へ",
    question: "統計を、課題の提出で終わらせない。",
    promise: (
      <>
        上級生ゼロの学環で、
        <br />
        相模原の先輩とつながる。
      </>
    ),
    label: "学環の人へ",
    tone: "[--door:var(--color-brand-800)] [--door-soft:var(--color-brand-100)]",
  },
  bunkei: {
    title: "文系学部のあなたへ",
    question: (
      <>
        アイデアはある。
        <br />
        つくり方をまだ知らないだけ。
      </>
    ),
    promise: (
      <>
        「知らない」から、
        <br />
        一緒に始めます。
      </>
    ),
    label: "文系学部の人へ",
    tone: "[--door:var(--color-aoyama-bunkei)] [--door-soft:var(--color-aoyama-bunkei-soft)]",
  },
};

// ハイドレーションが終わったか。終わるまでは（JS が動かないときも）両方のパネルを縦に並べて見せる
const subscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/**
 * 「あなたは、どちら？」の所属のカード。押すとカードが裏返り、その所属の案内が開く。もう一度押すと閉じる。
 * ヒーローの「学環の人へ」などのリンク（#for-<所属>）と、外部からのリンク（?door=<所属>）で、最初に開く所属を選べる
 */
export function DoorCards({ panels, note }: DoorCardsProps) {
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

  // 片方を開いている間は、2つのパネルを同じ場所に重ね、開いていないほうは見えないまま高さだけを残す。
  // カードを切り替えても、下に続く内容の位置が動かないようにするため
  const stacked = hydrated && door !== null;

  return (
    <div className="flex flex-col gap-3.5 lg:gap-5">
      <p className="text-[12.5px] font-bold text-slate-600">あてはまる方を、タップしてください</p>
      <div className="flex gap-2 lg:gap-3.5">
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
              className={`group h-[104px] min-w-0 flex-1 cursor-pointer rounded-[20px] transition-[opacity,filter] duration-350 perspective-[1200px] focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-4 focus-visible:outline-none max-[389px]:h-36 lg:h-60 lg:rounded-[28px] ${card.tone} ${
                dimmed ? "opacity-50 grayscale-50 hover:opacity-80" : ""
              }`}
            >
              <span
                className={`relative block size-full transition-transform duration-800 ease-[cubic-bezier(.3,1.3,.5,1)] transform-3d motion-reduce:transition-none ${
                  open ? "rotate-y-180" : "group-hover:-rotate-y-10"
                }`}
              >
                {/* 表（閉じているとき）。どちらも選んでいない間は、押せることが伝わるよう小さく揺らす */}
                <span
                  className={`absolute inset-0 flex flex-col justify-center gap-[3px] rounded-[20px] bg-(--door) bg-[radial-gradient(circle_at_20%_20%,rgb(255_255_255/0.12)_0_18%,transparent_19%),radial-gradient(circle_at_80%_85%,rgb(255_255_255/0.1)_0_22%,transparent_23%)] px-3.5 text-left text-white shadow-[0_18px_40px_-18px_rgb(15_23_42/0.5)] backface-hidden lg:items-center lg:gap-3 lg:rounded-[28px] lg:text-center ${
                    door === null ? "aoyama-wiggle" : ""
                  } ${d === "bunkei" ? "[animation-delay:1.5s]" : ""}`}
                >
                  <span className="hidden text-[13px] font-bold tracking-[0.14em] opacity-80 lg:block">
                    TAP TO OPEN
                  </span>
                  <span className="text-[15px] font-black lg:text-2xl">{card.title}</span>
                  <span className="text-xs leading-[1.45] font-bold opacity-90 lg:text-[17px]">
                    {card.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute right-2.5 bottom-2 text-xs font-bold tracking-[0.12em] opacity-70 lg:hidden"
                  >
                    TAP
                  </span>
                </span>
                {/* 裏（開いたとき） */}
                <span className="absolute inset-0 flex rotate-y-180 flex-col justify-center gap-1 rounded-[20px] border-[2.5px] border-(--door) bg-white px-3 text-left backface-hidden lg:items-center lg:gap-3 lg:rounded-[28px] lg:border-3 lg:p-6 lg:text-center">
                  <span className="text-xs font-black text-(--door) lg:rounded-full lg:bg-(--door-soft) lg:px-2.5 lg:py-1">
                    あなたへの約束
                  </span>
                  <span className="text-[13px] leading-[1.45] font-black text-slate-900 lg:text-2xl lg:leading-normal">
                    {card.promise}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {note}

      <div className={stacked ? "grid" : "flex flex-col gap-5"}>
        {DOORS.map((d) => {
          const ghost = stacked && door !== d;
          return (
            <div
              key={d}
              id={`panel-${d}`}
              role="region"
              aria-label={CARDS[d].label}
              hidden={hydrated && door === null}
              inert={ghost}
              className={`${stacked ? "[grid-area:1/1]" : ""} ${
                ghost ? "invisible" : "aoyama-panel-in"
              } ${CARDS[d].tone}`}
            >
              {panels[d]}
            </div>
          );
        })}
      </div>
    </div>
  );
}
