"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";

import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { WORK_KINDS, WORKS } from "@/features/works/data";
import { filterWorks, type WorkFilter, workFilterOptions, workVerb } from "@/features/works/filter";

const FILTER_OPTIONS = workFilterOptions(WORKS);

/**
 * 遊べる作品の一覧と、種類（ゲーム・Webアプリ）での絞り込み。
 * JavaScript が動かない環境でも、最初はすべての作品を表示する
 */
export function WorkList() {
  const [filter, setFilter] = useState<WorkFilter>("all");
  const works = filterWorks(WORKS, filter);

  return (
    <div className="flex flex-col gap-8">
      <div role="group" aria-label="種類で絞り込む" className="flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((option) => {
          const selected = option.id === filter;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setFilter(option.id)}
              className={`min-h-11 cursor-pointer rounded-full border-[1.5px] border-slate-900 px-4.5 py-2.5 text-[15px] font-bold transition-colors md:px-5.5 ${selected ? "bg-slate-900 text-white" : "bg-white text-slate-900 hover:bg-slate-100"}`}
            >
              {option.label}（{option.count}）
            </button>
          );
        })}
      </div>

      <ul className="grid gap-10 md:grid-cols-2 md:gap-x-8 md:gap-y-14 lg:grid-cols-3">
        {works.map((work) => {
          const verb = workVerb(work.kind);
          return (
            <li key={work.title}>
              <a
                href={work.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${work.title}を${verb}（新しいタブで開きます）`}
                className="group flex h-full flex-col gap-3 text-slate-900"
              >
                <ImageWithFallback
                  src={work.image}
                  alt=""
                  className="aspect-video w-full rounded-[14px] bg-slate-100 object-cover transition-opacity group-hover:opacity-90"
                />
                <p className="flex justify-between gap-2 text-sm text-slate-600">
                  <span>{WORK_KINDS.find((k) => k.id === work.kind)?.label}</span>
                  <span>{work.creator ? `制作：${work.creator}` : "メンバー作品"}</span>
                </p>
                <h3 className="text-lg leading-[1.45] font-bold group-hover:text-brand-800 md:text-xl">
                  {work.title}
                </h3>
                <p className="text-sm leading-[1.85] text-slate-600 md:text-[15px]">{work.desc}</p>
                <p className="mt-auto flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
                  <span className="text-[13px] text-slate-600">
                    {work.festival2026 && "相模原祭2026で展示"}
                  </span>
                  <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-slate-900 px-4.5 text-sm font-bold whitespace-nowrap text-white transition-colors group-hover:bg-brand-800">
                    {verb}
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </span>
                </p>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
