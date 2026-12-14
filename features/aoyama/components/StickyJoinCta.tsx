"use client";

import { useEffect, useState } from "react";

type StickyJoinCtaProps = {
  /** 画面に入っている間はボタンを隠す要素の id（ヒーローの同じボタンが見えている間は、重ねて出さない） */
  hideWhileVisibleId: string;
  /** 画面に入ったら、通り過ぎた後も含めてボタンを隠す要素の id（最後の入会案内） */
  hideAfterVisibleId: string;
  children: React.ReactNode;
};

/**
 * スマホ幅で画面の下に固定する入会のボタン。
 * ヒーローのボタンが見えている間と、ページの最後の入会案内が見えた後は隠す
 */
export function StickyJoinCta({
  hideWhileVisibleId,
  hideAfterVisibleId,
  children,
}: StickyJoinCtaProps) {
  // 最初はヒーローのボタンが見えているので、隠した状態から始める
  const [heroVisible, setHeroVisible] = useState(true);
  const [reachedEnd, setReachedEnd] = useState(false);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    const hero = document.getElementById(hideWhileVisibleId);
    if (hero) {
      const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting));
      observer.observe(hero);
      observers.push(observer);
    }
    const end = document.getElementById(hideAfterVisibleId);
    if (end) {
      const observer = new IntersectionObserver(([entry]) => {
        setReachedEnd(entry.isIntersecting || entry.boundingClientRect.top < 0);
      });
      observer.observe(end);
      observers.push(observer);
    }
    return () => observers.forEach((observer) => observer.disconnect());
  }, [hideWhileVisibleId, hideAfterVisibleId]);

  const hidden = heroVisible || reachedEnd;

  return (
    <div
      className={`sticky bottom-3.5 z-40 h-0 transition-[opacity,translate] duration-700 lg:hidden ${
        hidden ? "pointer-events-none translate-y-3.5 opacity-0" : ""
      }`}
      // 隠している間は、キーボードでも移動できないようにする
      inert={hidden}
    >
      <div className="absolute inset-x-4 bottom-0">{children}</div>
    </div>
  );
}
