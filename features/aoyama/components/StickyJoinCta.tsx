"use client";

import { useEffect, useState } from "react";

type StickyJoinCtaProps = {
  /** 画面に入ったらボタンを隠す要素の id（同じ入会の案内が見えている間は、重ねて出さない） */
  hideWhenVisibleId: string;
  children: React.ReactNode;
};

/**
 * スマホ幅で画面の下に固定する入会のボタン。
 * ページの最後の入会案内が見えたら（通り過ぎた後も）隠す
 */
export function StickyJoinCta({ hideWhenVisibleId, children }: StickyJoinCtaProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById(hideWhenVisibleId);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      setHidden(entry.isIntersecting || entry.boundingClientRect.top < 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [hideWhenVisibleId]);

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
