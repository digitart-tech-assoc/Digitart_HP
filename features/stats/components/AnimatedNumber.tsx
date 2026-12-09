"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";

import { observeFirstEntry } from "@/features/stats/components/observeFirstEntry";

function format(value: number, suffix: string) {
  // サーバーと閲覧者の端末でロケールが違っても、同じ表記になるよう固定する
  return value.toLocaleString("ja-JP") + suffix;
}

/**
 * 画面に十分入ったときに、0 から value まで 1 回だけカウントアップする数値。
 * 初期 HTML には最終的な値を出しておき、JS が読み込めない環境・視差効果を減らす設定・
 * 読み込んだ時点ですでに見えているときは、カウントアップせずにその値を表示する。
 * まだ見えていない数値だけを、見えないうちに 0 にしておく（表示中の値が 0 に戻る瞬間を見せないため）
 */
export function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    let controls: ReturnType<typeof animate> | undefined;
    const stopObserving = observeFirstEntry(node, {
      onPending: () => {
        node.textContent = format(0, suffix);
      },
      onEnter: () => {
        controls = animate(0, value, {
          duration: 1.6,
          ease: "easeOut",
          onUpdate: (v) => {
            node.textContent = format(Math.round(v), suffix);
          },
        });
      },
    });

    return () => {
      stopObserving();
      controls?.stop();
      node.textContent = format(value, suffix);
    };
  }, [value, suffix]);

  return <span ref={ref}>{format(value, suffix)}</span>;
}
