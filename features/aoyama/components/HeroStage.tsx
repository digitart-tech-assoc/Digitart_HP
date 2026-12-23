"use client";

import "./aoyamaHero.css";

import { Play } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { LG_QUERY } from "@/features/aoyama/components/CampusIllustration";
import { decideHeroMode, OPENING_TIMELINE } from "@/features/aoyama/opening";
import { prefersReducedMotion } from "@/lib/reducedMotion";

/** 段階の意味は aoyamaHero.css を参照 */
type Stage = "static" | 0 | 1 | 2 | 3;

type HeroStageProps = {
  /** 「青山強化宣言」のタイトル（SVG） */
  title: React.ReactNode;
  /** 校舎のイラスト（SVG） */
  illustration: React.ReactNode;
  /** 見出しと説明文。幕が上がってから表示する */
  lead: React.ReactNode;
  /** ボタン・リンク。幕が上がってから表示する */
  actions: React.ReactNode;
};

/** 校舎のイラストの元データ（3D都市モデル 渋谷区 2025年度）の配布ページ */
const PLATEAU_DATASET_URL = "https://www.geospatial.jp/ckan/dataset/plateau-13113-shibuya-ku-2025";

/**
 * ヒーローの演出を進める。描画の切り替えは data-stage と CSS で行い、ここでは段階とタイトルの位置だけを管理する。
 * 最初に再生するかどうかは、ヒーローの直前のスクリプトが付けた <html data-aoyama-hero> で決める。
 * サイト内の移動で開いたときは、スクリプトが実行されないので、ここで同じ印を付ける（features/aoyama/opening.ts）
 */
export function HeroStage({ title, illustration, lead, actions }: HeroStageProps) {
  const [stage, setStage] = useState<Stage>("static");
  // オープニングの間、タイトルを画面の中央に大きく置くための transform
  const [titleTransform, setTitleTransform] = useState<string | undefined>(undefined);
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const timersRef = useRef<number[]>([]);
  const startedAtRef = useRef(0);
  const modeRef = useRef<string | null>(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  /** タイトルを、ヒーローのうち画面に見えている部分の中央に移す transform を計算する */
  const centerTitle = useCallback(() => {
    const hero = heroRef.current;
    const titleEl = titleRef.current;
    if (!hero || !titleEl) return;
    const heroRect = hero.getBoundingClientRect();
    const titleRect = titleEl.getBoundingClientRect();
    const top = Math.max(heroRect.top, 0);
    const bottom = Math.min(heroRect.bottom, window.innerHeight);
    const dx = heroRect.left + heroRect.width / 2 - (titleRect.left + titleRect.width / 2);
    const dy = (top + bottom) / 2 - (titleRect.top + titleRect.height / 2);
    const preferred = window.matchMedia(LG_QUERY).matches ? 2.6 : 1.7;
    // スマホ幅でも、拡大したタイトルが画面からはみ出さないようにする
    const scale = Math.min(preferred, (heroRect.width * 0.9) / titleRect.width);
    setTitleTransform(`translate(${dx}px, ${dy}px) scale(${scale})`);
  }, []);

  const finish = useCallback(() => {
    clearTimers();
    setTitleTransform(undefined);
    setStage(3);
  }, [clearTimers]);

  const playOpening = useCallback(() => {
    clearTimers();
    startedAtRef.current = performance.now();
    setStage(0);
    centerTitle();
    timersRef.current = [
      window.setTimeout(() => setStage(1), OPENING_TIMELINE.draw),
      window.setTimeout(() => {
        setTitleTransform(undefined);
        setStage(2);
      }, OPENING_TIMELINE.live),
      window.setTimeout(() => setStage(3), OPENING_TIMELINE.end),
    ];
  }, [centerTitle, clearTimers]);

  // 最初の段階は、サーバーの HTML と合わせて static から始め、ヒーローの直前のスクリプトが付けた印を見て決める。
  // 印が付いている間は CSS が static を「再生前」として描画するので、ここで段階を変えるまでの間もちらつかない。
  // サイト内の移動で開いたときに完成形が一瞬見えないよう、印は画面に描かれる前（useLayoutEffect）に付ける
  useLayoutEffect(() => {
    const root = document.documentElement;
    // 開発時の StrictMode で effect が 2 回実行されても、最初に読んだ印を使う
    modeRef.current ??= root.dataset.aoyamaHero ?? decideHeroMode() ?? "none";
    const mode = modeRef.current;
    // StrictMode の 1 回目の後片付けで印が消えると、再生前なのに完成形として描画され、校舎が建つ前に色づいてしまうので、付け直す
    if (mode !== "none") root.dataset.aoyamaHero = mode;
    const id = window.setTimeout(() => {
      if (mode === "opening") playOpening();
      else if (mode === "kv") setStage(3);
    }, 0);
    return () => {
      window.clearTimeout(id);
      // 次に開いたときに前の印を使わず判定し直すよう、ページを離れたら印を消す
      delete root.dataset.aoyamaHero;
    };
  }, [playOpening]);

  // オープニングの途中でスクロールしたら、最後まで飛ばす（読みたい人を待たせない）。
  // 「もう一度再生」で先頭に戻したときのスクロールでは飛ばさないよう、再生を始めた直後は無視する
  useEffect(() => {
    if (stage === "static" || stage === 3) return;
    const onScroll = () => {
      if (performance.now() - startedAtRef.current > 400) finish();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [stage, finish]);

  useEffect(() => clearTimers, [clearTimers]);

  const replay = () => {
    if (prefersReducedMotion()) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    playOpening();
  };

  return (
    <section
      ref={heroRef}
      data-stage={stage}
      aria-label="青山強化宣言"
      className="aoyama-hero relative h-[min(100svh,812px)] min-h-160 overflow-hidden bg-white pt-16 lg:h-auto lg:min-h-0 lg:bg-aoyama-ground"
    >
      {/* オープニングの幕。どこを押しても飛ばせる */}
      <div className="aoyama-opening absolute inset-0 z-10 bg-aoyama-ground" onClick={finish}>
        <button
          type="button"
          onClick={finish}
          className="absolute top-20 right-4 inline-flex min-h-11 items-center rounded-full border-[1.5px] border-slate-300 bg-white px-5 text-[13px] font-bold text-slate-700 lg:top-26 lg:right-10"
        >
          スキップ
        </button>
        <div
          aria-hidden="true"
          className="absolute bottom-14 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3"
        >
          <span className="text-xs font-semibold tracking-[0.24em] whitespace-nowrap text-slate-700">
            DIGITART TECHNOLOGY ASSOCIATION
          </span>
          <span className="relative h-0.5 w-30 overflow-hidden rounded-full bg-slate-900/10 lg:w-40">
            <span className="aoyama-opening-bar absolute inset-0 bg-brand-logo" />
          </span>
        </div>
      </div>

      <div className="relative flex h-full flex-col justify-end lg:block lg:h-[900px]">
        {/* 校舎のイラスト。スマホ幅では画面幅の 135%（タブレット幅は 120%）で置いて全体が見渡せる引きの縮尺にし、
            キャンパス（イラストの横 57% の位置）を画面の中央に合わせる。PC 幅では幅 2560px のものを中央に置く。
            どちらも画面からはみ出す分は隠す */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 w-[135%] -translate-x-[57%] md:w-[120%] lg:h-[900px] lg:w-[2560px] lg:-translate-x-1/2">
            {illustration}
            {/* スマホ幅ではイラストの下端が途切れて見えないよう、下の白背景になじませる */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[35%] bg-linear-to-b from-transparent to-white lg:hidden"
            />
            {/* 2560px より広い画面で、イラストの左右の端が途切れて見えないよう、背景の色になじませる */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 hidden w-24 bg-linear-to-r from-aoyama-ground to-transparent min-[2560px]:block"
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-0 right-0 hidden w-24 bg-linear-to-l from-aoyama-ground to-transparent min-[2560px]:block"
            />
          </div>
          {/* スマホ幅では、下に重ねる文字を読みやすくするため、イラストの下側を白くぼかす */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-b/srgb from-transparent from-36% via-white/90 via-54% to-white to-66% lg:hidden"
          />
          {/* 文字を読みやすくするため、PC 幅では見出しの後ろのイラストを薄くする。
              画面の幅が変わっても文字とずれないよう、見出しと同じ max-w-7xl を基準に置く */}
          <div aria-hidden="true" className="absolute inset-0 mx-auto hidden max-w-7xl lg:block">
            <div className="absolute top-[50px] -left-10 h-[590px] w-[560px] bg-aoyama-ground/75 blur-[56px]" />
          </div>
          {/* PLATEAU のサイトポリシーで、出典と加工したことの記載が求められている */}
          <a
            href={PLATEAU_DATASET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute top-3 left-3 rounded bg-white/80 px-2 py-1 text-xs text-slate-600 hover:underline lg:top-auto lg:bottom-9 lg:left-10 lg:text-[11px]"
          >
            Project PLATEAU より作成
          </a>
          <button
            type="button"
            onClick={replay}
            className="aoyama-after aoyama-replay absolute top-3 right-3.5 z-20 inline-flex min-h-9 items-center gap-2 rounded-full bg-white/90 px-3.5 text-xs font-bold text-slate-900 shadow-[0_4px_16px_--alpha(var(--color-slate-900)/8%)] lg:top-auto lg:right-[78px] lg:bottom-9 lg:min-h-11 lg:px-5 lg:text-[13px]"
          >
            <Play aria-hidden="true" className="size-3 fill-brand-800 text-brand-800" />
            もう一度再生
          </button>
        </div>

        {/* 見出し・説明文・ボタン。スマホ幅ではイラストの下側に、PC 幅ではイラストの左上に重ねる */}
        <div className="relative px-5 pb-6 lg:absolute lg:inset-x-0 lg:top-[100px] lg:mx-auto lg:max-w-7xl lg:px-10 lg:pt-0 lg:pb-0">
          <div className="flex flex-col gap-3.5 lg:max-w-[560px] lg:gap-[18px]">
            <p
              ref={titleRef}
              role="img"
              aria-label="青山強化宣言"
              style={{ transform: titleTransform }}
              className="aoyama-title relative z-20 w-[195px] self-start lg:mb-1 lg:w-[260px]"
            >
              {title}
            </p>
            {lead}
            <div className="lg:mt-1">{actions}</div>
          </div>
        </div>
      </div>

      {/* スクロールを促す線（PC 幅のみ）。「もう一度再生」の右に並べる */}
      <div
        aria-hidden="true"
        className="aoyama-after absolute right-10 bottom-9 hidden flex-col items-center gap-2.5 lg:flex"
      >
        <span className="text-xs font-semibold tracking-[0.2em] [writing-mode:vertical-rl]">
          Scroll
        </span>
        <span className="relative h-16 w-[1.5px] overflow-hidden bg-slate-900/15">
          <span className="aoyama-scroll-cue absolute inset-0 bg-slate-900" />
        </span>
      </div>
    </section>
  );
}
