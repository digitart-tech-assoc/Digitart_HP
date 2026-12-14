"use client";

import Link from "next/link";
import { useState } from "react";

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
 * 先輩のカード。1枚選ぶと、その先輩のひとことと紹介が開く。
 * カードの並びと動きは aoyamaIllustrations.css の .aoyama-deck に書いている
 */
export function SenpaiDeck({ avatar, askHref }: SenpaiDeckProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const senpai = selected === null ? undefined : SENPAI[selected];

  return (
    // PC 幅では、カードの列が縮むのに合わせて紹介の欄が広がる。欄の中身は最初から最終的な幅（全体 − カードの列 500px − 間 28px）に
    // しておき、はみ出す分は隠す。広がる途中で文字が折り返し直して、行がずれて見えないようにするため
    <div className="@container flex flex-col gap-3.5 lg:flex-row lg:items-center lg:gap-7">
      <div
        className={`flex flex-col gap-1.5 lg:flex-none lg:transition-[width] lg:duration-700 ${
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
              onClick={() => setSelected(selected === i ? null : i)}
              className={`aoyama-deck-card flex w-[102px] flex-none cursor-pointer flex-col overflow-hidden rounded-2xl bg-white text-left shadow-[0_16px_30px_-18px_rgb(15_23_42/0.55)] focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:outline-none lg:h-[316px] lg:w-[230px] lg:rounded-3xl ${TONES[s.tone]}`}
            >
              <span className="relative flex justify-center bg-(--senpai) bg-[radial-gradient(circle_at_18%_22%,rgb(255_255_255/0.13)_0_16%,transparent_17%),radial-gradient(circle_at_84%_82%,rgb(255_255_255/0.1)_0_24%,transparent_25%)] pt-[18px] pb-2.5 lg:h-[56%] lg:flex-none lg:items-center lg:p-0">
                <span className="flex size-[54px] items-center justify-center rounded-full bg-(--senpai-soft) lg:size-28">
                  <span aria-hidden="true" className="block w-[33px] lg:w-[69px]">
                    {avatar}
                  </span>
                </span>
                <span className="absolute top-1.5 left-2 text-[10px] font-bold text-white/80 lg:top-2.5 lg:left-3 lg:text-[13px]">
                  No.{String(i + 1).padStart(2, "0")}
                </span>
              </span>
              <span className="flex flex-col gap-[3px] px-[9px] pt-2 pb-2.5 lg:flex-1 lg:justify-center lg:gap-1 lg:px-[18px] lg:py-3.5">
                <span className="text-sm font-black text-slate-900 lg:text-xl">{s.name}</span>
                <span className="text-[10.5px] leading-[1.45] font-bold text-(--senpai-text) lg:text-[12.5px]">
                  {s.role}
                </span>
                <span className="hidden text-xs text-slate-600 lg:block">得意：{s.skill}</span>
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
              気になる先輩を、1枚引いてみてください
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
            <p className="text-[13px] font-black text-(--senpai-text)">
              {senpai.name}から、ひとこと
            </p>
            <p className="text-sm leading-[1.85] font-bold text-slate-900 lg:text-base">
              「{senpai.quote}」
            </p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 gap-y-1.5 text-sm leading-[1.7]">
              <dt className="font-bold text-slate-600">所属</dt>
              <dd>{senpai.faculty}</dd>
              <dt className="font-bold text-slate-600">得意</dt>
              <dd>{senpai.skill}</dd>
              <dt className="font-bold text-slate-600">作品</dt>
              <dd>
                {senpai.work ? (
                  <Link
                    href={senpai.work.href}
                    className="font-bold text-brand-800 underline underline-offset-4"
                  >
                    {senpai.work.title}
                  </Link>
                ) : (
                  "—"
                )}
              </dd>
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
