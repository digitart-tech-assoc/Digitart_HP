"use client";

import { useEffect, useRef, useState } from "react";

import { type Door, DOORS, parseDoor } from "@/features/aoyama/data";

type DoorTabsProps = {
  /** 所属ごとのパネルの中身 */
  panels: Record<Door, React.ReactNode>;
};

const TABS: Record<Door, { sub: string; label: React.ReactNode }> = {
  gakkan: {
    sub: "For 学環",
    label: (
      <>
        <span className="lg:hidden">学環です</span>
        <span className="hidden lg:inline">統計データサイエンス学環です</span>
      </>
    ),
  },
  bunkei: { sub: "For 文系学部", label: "文系学部です" },
};

/**
 * 「あなたは、どちら？」の所属の切り替え。
 * ヒーローの「学環の人へ」などのリンク（#for-<所属>）と、外部からのリンク（?door=<所属>）で、最初に開く所属を選べる。
 * JS が動かないときは、学環のパネルだけが表示される
 */
export function DoorTabs({ panels }: DoorTabsProps) {
  const [door, setDoor] = useState<Door>("gakkan");
  const tabRefs = useRef<Record<Door, HTMLButtonElement | null>>({ gakkan: null, bunkei: null });

  useEffect(() => {
    const sync = () => {
      const fromUrl = parseDoor(window.location.search, window.location.hash);
      if (fromUrl) setDoor(fromUrl);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  // タブの左右キーでの移動（WAI-ARIA の Tabs パターン）
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = DOORS[(DOORS.indexOf(door) + 1) % DOORS.length];
    setDoor(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="flex flex-col gap-6 lg:gap-9">
      <div
        role="tablist"
        aria-label="あなたの所属"
        onKeyDown={onKeyDown}
        className="flex max-w-[720px] gap-1.5 rounded-full bg-white p-1.5 shadow-[0_2px_0_rgb(15_23_42/0.05)]"
      >
        {DOORS.map((d) => {
          const selected = door === d;
          return (
            <button
              key={d}
              ref={(el) => {
                tabRefs.current[d] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${d}`}
              aria-controls={`panel-${d}`}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setDoor(d)}
              className={`flex min-h-[58px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2.5 transition-colors focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none lg:min-h-16 ${
                selected ? "bg-brand-800 text-white" : "text-slate-600 hover:bg-brand-50"
              }`}
            >
              <span className="text-xs font-semibold opacity-80">{TABS[d].sub}</span>
              <span className="text-sm font-black lg:text-base">{TABS[d].label}</span>
            </button>
          );
        })}
      </div>

      {DOORS.map((d) => (
        <div
          key={d}
          id={`panel-${d}`}
          role="tabpanel"
          aria-labelledby={`tab-${d}`}
          hidden={door !== d}
          tabIndex={0}
          className="focus-visible:outline-none"
        >
          {panels[d]}
        </div>
      ))}
    </div>
  );
}
