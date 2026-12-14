"use client";

import { useEffect, useState } from "react";

import type { CampusSources } from "@/features/aoyama/illustrations";

/** PC 幅（Tailwind の lg）。ヒーローのレイアウト・イラスト・タイトルの拡大率を切り替える */
export const LG_QUERY = "(min-width: 1024px)";

/**
 * 校舎のイラスト。<img> では SVG の中の要素を CSS で動かせないため、読み込んで HTML に差し込む。
 *
 * サーバーで埋め込まないのは、HTML と React のデータ（RSC ペイロード）の両方に SVG が入って 2 倍の量になるうえ、
 * PC 用とスマホ用の両方を全員に送ることになるため。差し込むのが遅れても、演出は差し込んだ時点から始まる（aoyamaHero.css）
 */
export function CampusIllustration({ sources }: { sources: CampusSources }) {
  const [svg, setSvg] = useState("");

  useEffect(() => {
    const query = window.matchMedia(LG_QUERY);
    let controller: AbortController | undefined;

    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        const response = await fetch(query.matches ? sources.wide : sources.narrow, { signal });
        if (!response.ok) return;
        const text = await response.text();
        if (!signal.aborted) setSvg(text);
      } catch {
        // 読み込めなくても、背景の色だけでページは読めるので何もしない（中断したときもここに来る）
      }
    };

    void load();
    // 画面の向きを変えたときなどに、幅に合うほうへ差し替える
    query.addEventListener("change", load);
    return () => {
      query.removeEventListener("change", load);
      controller?.abort();
    };
  }, [sources.wide, sources.narrow]);

  return (
    <>
      {/* React の読み込みを待たずに、幅に合うほうだけを先に読み込む */}
      <link rel="preload" as="fetch" href={sources.wide} media={LG_QUERY} crossOrigin="anonymous" />
      <link
        rel="preload"
        as="fetch"
        href={sources.narrow}
        media={`not all and ${LG_QUERY}`}
        crossOrigin="anonymous"
      />
      {/* スマホ幅ではヒーローの高さに合わせ、幅は縦横比から決める（はみ出す分は HeroStage が隠す） */}
      <div
        role="img"
        aria-label="真っ白な青山の街並みの中で、青山キャンパスの校舎だけが色づくイラスト"
        className="aoyama-kv h-full lg:h-auto [&>svg]:block [&>svg]:h-full [&>svg]:w-auto [&>svg]:max-w-none lg:[&>svg]:h-auto lg:[&>svg]:w-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {/* JS が動かないときは、演出なしの完成形を画像として出す */}
      <noscript>
        <picture>
          <source media={LG_QUERY} srcSet={sources.wide} />
          <img
            src={sources.narrow}
            alt=""
            className="block h-full w-auto max-w-none lg:h-auto lg:w-full"
          />
        </picture>
      </noscript>
    </>
  );
}
