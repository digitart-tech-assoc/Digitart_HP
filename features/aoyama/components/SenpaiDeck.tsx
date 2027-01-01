"use client";

import Link from "next/link";
import { useState } from "react";

import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { type Senpai, SENPAI } from "@/features/aoyama/data";

const TONES: Record<Senpai["tone"], string> = {
  green:
    "[--senpai:var(--color-brand-800)] [--senpai-soft:var(--color-brand-100)] [--senpai-text:var(--color-brand-800)]",
  teal: "[--senpai:var(--color-aoyama-teal)] [--senpai-soft:var(--color-aoyama-teal-soft)] [--senpai-text:var(--color-aoyama-teal)]",
  bunkei:
    "[--senpai:var(--color-aoyama-bunkei)] [--senpai-soft:var(--color-aoyama-bunkei-soft)] [--senpai-text:var(--color-aoyama-bunkei)]",
};

type SenpaiDeckProps = {
  /** カードに描く顔のイラスト */
  avatar: React.ReactNode;
  /** 「Discord で質問する」の行き先。Discord の招待は公開していないので、仮入会のフォームに案内する */
  askHref: string;
};

/**
 * 先輩の紹介。1人選ぶと、その先輩のひとことと紹介が開く。もう一度押すと閉じる。
 * スマホ幅では1行ずつの名簿、PC 幅ではカードで選ぶ。カードの並びと動きは aoyamaIllustrations.css の .aoyama-deck に書いている
 */
export function SenpaiDeck({ avatar, askHref }: SenpaiDeckProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const senpai = selected === null ? undefined : SENPAI[selected];
  const toggle = (i: number) => setSelected(selected === i ? null : i);

  return (
    // PC 幅では、カードの列が縮むのに合わせて紹介の欄が広がる。欄の中身は最初から最終的な幅（全体 − カードの列 500px − 間 28px）に
    // しておき、はみ出す分は隠す。広がる途中で文字が折り返し直して、行がずれて見えないようにするため
    <div className="@container flex flex-col gap-3.5 lg:flex-row lg:items-center lg:gap-7">
      {/* スマホ幅: 縦に並べた名簿。カードを横に3枚並べるより、名前と役割を読みやすくする */}
      <ul className="flex flex-col gap-2 lg:hidden">
        {SENPAI.map((s, i) => {
          const isOpen = selected === i;
          return (
            <li key={s.name}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls="senpai-sheet"
                onClick={() => toggle(i)}
                className={`flex min-h-20 w-full cursor-pointer items-center gap-4 rounded-2xl bg-white py-3 pr-4 pl-3 text-left transition-[opacity,filter,box-shadow] duration-300 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none ${TONES[s.tone]} ${
                  isOpen
                    ? "shadow-[inset_0_0_0_2px_var(--color-brand-800),0_14px_30px_-18px_--alpha(var(--color-slate-900)/50%)]"
                    : senpai
                      ? "opacity-55 grayscale-40"
                      : ""
                }`}
              >
                <span className="flex-none rounded-full bg-(--senpai) p-1">
                  <span className="flex size-14 items-center justify-center overflow-hidden rounded-full bg-(--senpai-soft)">
                    {s.icon ? (
                      <ImageWithFallback
                        src={s.icon}
                        alt=""
                        width={256}
                        height={256}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                      />
                    ) : (
                      <span aria-hidden="true" className="block w-[33px]">
                        {avatar}
                      </span>
                    )}
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-base font-black text-slate-900">{s.name}</span>
                  <span className="text-sm leading-normal font-bold text-(--senpai-text)">
                    {s.role}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`flex-none text-xl text-(--senpai-text) transition-transform duration-300 motion-reduce:transition-none ${
                    isOpen ? "rotate-90" : ""
                  }`}
                >
                  ›
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* PC 幅: カードを扇のように広げて、1枚選ぶ */}
      <div
        className={`hidden flex-col gap-1.5 lg:flex lg:flex-none lg:transition-[width] lg:duration-700 ${
          senpai ? "lg:w-[500px]" : "lg:w-full"
        }`}
      >
        <div className="aoyama-deck" data-selected={senpai ? "" : undefined}>
          {SENPAI.map((s, i) => (
            <button
              key={s.name}
              type="button"
              data-pos={i}
              aria-expanded={selected === i}
              aria-controls="senpai-sheet"
              onClick={() => toggle(i)}
              className={`aoyama-deck-card flex h-[316px] w-[230px] flex-none cursor-pointer flex-col overflow-hidden rounded-3xl bg-white text-left shadow-[0_16px_30px_-18px_--alpha(var(--color-slate-900)/55%)] focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:outline-none ${TONES[s.tone]}`}
            >
              <span className="relative flex h-[56%] flex-none items-center justify-center bg-(--senpai) bg-[radial-gradient(circle_at_18%_22%,--alpha(var(--color-white)/13%)_0_16%,transparent_17%),radial-gradient(circle_at_84%_82%,--alpha(var(--color-white)/10%)_0_24%,transparent_25%)]">
                <span className="flex size-28 items-center justify-center overflow-hidden rounded-full bg-(--senpai-soft)">
                  {s.icon ? (
                    <ImageWithFallback
                      src={s.icon}
                      alt=""
                      width={256}
                      height={256}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover"
                    />
                  ) : (
                    <span aria-hidden="true" className="block w-[69px]">
                      {avatar}
                    </span>
                  )}
                </span>
                <span className="absolute top-2.5 left-3 text-[13px] font-bold text-white/80">
                  No.{String(i + 1).padStart(2, "0")}
                </span>
              </span>
              <span className="flex flex-1 flex-col justify-center gap-1 px-[18px] py-3.5">
                <span className="text-xl font-black text-slate-900">{s.name}</span>
                <span className="text-[12.5px] leading-[1.45] font-bold text-(--senpai-text)">
                  {s.role}
                </span>
                {s.skill && <span className="text-xs text-slate-600">得意：{s.skill}</span>}
              </span>
            </button>
          ))}
        </div>
        <div className="flex min-h-10 items-center justify-center">
          {senpai ? (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="min-h-10 rounded-full border-[1.5px] border-slate-300 bg-white px-4 text-[13px] font-bold text-slate-900"
            >
              ↺ 選び直す
            </button>
          ) : (
            <p className="text-[13.5px] font-bold text-slate-600">
              気になる先輩を選んでみてください
            </p>
          )}
        </div>
      </div>

      <div id="senpai-sheet" className="lg:min-w-0 lg:flex-1 lg:overflow-hidden" hidden={!senpai}>
        {senpai && (
          <div
            key={senpai.name}
            role="region"
            aria-label={`${senpai.name}の紹介`}
            className={`aoyama-sheet-in flex flex-col gap-3.5 rounded-3xl bg-(--senpai-soft) px-[18px] py-5 lg:w-[calc(100cqw-528px)] lg:rounded-[32px] lg:px-9 lg:py-8 ${TONES[senpai.tone]}`}
          >
            <p className="text-[13px] font-black text-(--senpai-text)">{senpai.name}からコメント</p>
            <p className="text-sm leading-[1.85] font-bold text-slate-900 lg:text-base">
              {senpai.quote}
            </p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 gap-y-1.5 text-sm leading-[1.7]">
              <dt className="font-bold text-slate-600">所属</dt>
              <dd>{senpai.faculty}</dd>
              {senpai.skill && (
                <>
                  <dt className="font-bold text-slate-600">得意</dt>
                  <dd>{senpai.skill}</dd>
                </>
              )}
            </dl>
            <Link
              href={askHref}
              className="inline-flex min-h-12 items-center self-start rounded-full bg-(--senpai) px-[22px] text-sm font-black text-white transition-transform duration-300 hover:-translate-y-0.5"
            >
              仮入会して、Discord で質問する →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
