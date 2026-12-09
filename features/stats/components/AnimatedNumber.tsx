"use client";

import { useEffect, useRef } from "react";

import { observeFirstEntry } from "@/features/stats/components/observeFirstEntry";

const DURATION_MS = 1600;

/**
 * DOM を書き換える最小間隔（ms）。
 */
const MIN_STEP_MS = 50;

function format(value: number, suffix: string) {
  // サーバーと閲覧者の端末でロケールが違っても、同じ表記になるよう固定する
  return value.toLocaleString("ja-JP") + suffix;
}

/** 終わりに向かってゆっくりになる変化（easeOutCubic） */
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * 画面に十分入ったときに、0 から value まで 1 回だけカウントアップする数値。
 * 初期 HTML には最終的な値を出しておき、JS が読み込めない環境・視差効果を減らす設定・
 * 読み込んだ時点ですでに見えているときは、カウントアップせずにその値を表示する。
 * まだ見えていない数値だけを、見えないうちに 0 にしておく（表示中の値が 0 に戻る瞬間を見せないため）。
 *
 * スクロール中の負荷を抑えるため、アニメーションのライブラリは使わず、
 * MIN_STEP_MS（50ms）以上の間隔かつ表示する整数が変わったフレームだけ、既存のテキストノードの中身を書き換える
 * （textContent で置き換えるとノードの追加・削除になり、ページ全体のスタイルの再計算を招く）。
 * 数字は等幅（tabular-nums）にして、桁の幅の違いで周りが揺れないようにしている
 */
export function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    const text = node?.firstChild;
    if (!node || !(text instanceof Text)) return;

    let frame = 0;
    const show = (n: number) => {
      const next = format(n, suffix);
      if (text.data !== next) text.data = next;
    };

    const stopObserving = observeFirstEntry(node, {
      onPending: () => show(0),
      onEnter: () => {
        const start = performance.now();
        let lastUpdated = start;
        const tick = (now: number) => {
          const progress = Math.min(Math.max((now - start) / DURATION_MS, 0), 1);
          if (progress >= 1 || now - lastUpdated >= MIN_STEP_MS) {
            lastUpdated = now;
            show(Math.round(value * easeOut(progress)));
          }
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
    });

    return () => {
      stopObserving();
      cancelAnimationFrame(frame);
      show(value);
    };
  }, [value, suffix]);

  return (
    <span ref={ref} className="tabular-nums">
      {format(value, suffix)}
    </span>
  );
}
