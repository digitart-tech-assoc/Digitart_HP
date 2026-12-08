"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";

function format(value: number, suffix: string) {
  // サーバーと閲覧者の端末でロケールが違っても、同じ表記になるよう固定する
  return value.toLocaleString("ja-JP") + suffix;
}

/**
 * 画面に入るときに 0 から value までカウントアップする数値。
 * 初期 HTML には最終的な値を出しておき、JS が読み込めない環境や
 * 視差効果を減らす設定のときは、カウントアップせずにその値を表示する。
 * カウントアップは見た目の演出なので、始まるまでは最終的な値を表示しておく
 * （読み込み時に 0 にすると、まだスクロールしていないカードが「0件」のまま見えるため）。
 */
export function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let controls: ReturnType<typeof animate> | undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.textContent = format(0, suffix);
          controls = animate(0, value, {
            duration: 2,
            ease: "easeOut",
            onUpdate: (v) => {
              node.textContent = format(Math.round(v), suffix);
            },
          });
          observer.disconnect();
        }
      },
      // 画面に入る少し手前で始め、最終的な値から 0 に戻る瞬間が見えないようにする
      { rootMargin: "0px 0px 100px 0px" },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      controls?.stop();
      node.textContent = format(value, suffix);
    };
  }, [value, suffix]);

  return <span ref={ref}>{format(value, suffix)}</span>;
}
