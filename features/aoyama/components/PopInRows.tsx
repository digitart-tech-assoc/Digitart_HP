"use client";

import { useEffect, useRef } from "react";

type PopInRowsProps = {
  className?: string;
  /** 直下の要素1つを1行として、上から順に出す */
  children: React.ReactNode;
};

// 速くスクロールして何行も同時に画面に入っても、1行ずつ出てくるように空ける間隔
const STAGGER_MS = 130;

/**
 * 直下の行を、スクロールで画面に入った順に1行ずつ出す。動きは aoyamaIllustrations.css の .aoyama-pop などに書く。
 *
 * スクロール量に合わせて動かす reveal（app/globals.css）ではなく、画面に入ったときに再生するのは、
 * ゆっくりスクロールしても弾む勢いを残すため。
 * JS が動かないとき・視差効果を減らす設定のときに内容が隠れたままにならないよう、最初は見える状態で描画し、
 * これから画面に入ると分かってから隠す（data-armed）
 */
export function PopInRows({ className, children }: PopInRowsProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // すでに見えている・通り過ぎているときは、表示済みの内容を消さない（PC 幅で display: none のときもここで終わる）
    if (root.getBoundingClientRect().top < window.innerHeight) return;

    const rows = Array.from(root.children).filter((el) => el instanceof HTMLElement);
    let shown = 0;
    let nextStart = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        const last = Math.max(
          ...entries.map((e) => (e.isIntersecting ? rows.indexOf(e.target as HTMLElement) : -1)),
        );
        // ページの下から戻ってきたときも順番が崩れないよう、画面に入った行より上の行もまとめて出す
        for (; shown <= last; shown++) {
          const row = rows[shown];
          const now = performance.now();
          const start = Math.max(now, nextStart);
          nextStart = start + STAGGER_MS;
          row.style.setProperty("--pop-delay", `${Math.round(start - now)}ms`);
          row.dataset.shown = "";
          observer.unobserve(row);
        }
      },
      // 画面の下端ぎりぎりで再生すると見逃すので、少し入ってから出す
      { rootMargin: "0px 0px -12% 0px", threshold: 0.6 },
    );

    root.dataset.armed = "";
    rows.forEach((row) => observer.observe(row));

    return () => {
      observer.disconnect();
      delete root.dataset.armed;
      rows.forEach((row) => delete row.dataset.shown);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
