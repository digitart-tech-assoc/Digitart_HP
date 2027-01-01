"use client";

import { useEffect } from "react";

const TARGET_SELECTOR = ".aoyama-ill, .aoyama-wiggle";

/**
 * 画面外にあるイラスト（.aoyama-ill）とカード（.aoyama-wiggle）の無限アニメーションを止める。
 * SVG のアニメーションは画面外でも毎フレーム再描画されてメインスレッドを圧迫するため、
 * IntersectionObserver で見えている間だけ再生する（停止のスタイルは aoyamaIllustrations.css）。
 */
export function PauseOffscreenAnimations() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const targets = document.querySelectorAll<HTMLElement | SVGElement>(TARGET_SELECTOR);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.removeAttribute("data-offscreen");
          } else {
            entry.target.setAttribute("data-offscreen", "");
          }
        }
      },
      // 画面に入る少し前から再生を始め、見えた瞬間に止まって見えないようにする
      { rootMargin: "100px 0px" },
    );

    for (const el of targets) observer.observe(el);
    return () => {
      observer.disconnect();
      for (const el of targets) el.removeAttribute("data-offscreen");
    };
  }, []);

  return null;
}
