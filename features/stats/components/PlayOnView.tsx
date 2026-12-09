"use client";

import { useEffect, useRef } from "react";

import { observeFirstEntry } from "@/features/stats/components/observeFirstEntry";

/**
 * 画面に十分入ったときに 1 回だけ、中の要素のアニメーションを再生する枠。
 * data-play を pending（再生前）→ played（再生）に切り替え、見た目は app/globals.css の
 * .play-fade（自身または子をフェードイン）・.play-grow（棒を下から伸ばす）・.play-pop（ふわっと出す）で付ける。
 * スクロールに連動させないのは、画面の最下部で動いて見逃されることと、戻るたびに繰り返されることを避けるため
 */
export function PlayOnView({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    return observeFirstEntry(node, {
      onPending: () => {
        node.dataset.play = "pending";
      },
      onEnter: () => {
        node.dataset.play = "played";
      },
    });
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
