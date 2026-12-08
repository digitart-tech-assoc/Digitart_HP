import Link from "next/link";

import type { DisplayPeriod } from "@/features/home/displayPeriod";

export type PickupItem = DisplayPeriod & {
  href: string;
  en: string;
  ja: string;
  desc: string;
  /** 背景画像のパス（/images/... の形式） */
  image: string;
  imagePosition?: string;
  /** PC 表示で 2 列分の幅を使う（期間限定の告知など目立たせたいもの） */
  wide?: boolean;
};

/** トップページの「トピックス」。主要ページへの画像付きリンク */
export function PickupPages({ items }: { items: PickupItem[] }) {
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <Link
            href={item.href}
            key={item.href}
            className={`group relative min-h-[180px] overflow-hidden rounded-2xl border border-slate-200 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg md:min-h-[210px] ${item.wide ? "md:col-span-2" : ""}`}
          >
            <div
              className={`absolute inset-0 bg-cover ${item.imagePosition ?? "bg-center"} transition-transform duration-500 group-hover:scale-105`}
              style={{ backgroundImage: `url(${item.image})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900/62 via-slate-900/48 to-brand-900/52 transition-colors duration-300 group-hover:from-slate-900/55 group-hover:to-brand-800/45" />
            <div className="relative flex h-full items-start justify-between gap-4 p-5 md:p-6">
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold tracking-[0.25em] text-white/60 uppercase">
                  {item.en}
                </p>
                <h3 className="text-xl leading-tight font-black text-white md:text-2xl">
                  {item.ja}
                </h3>
                <p className="text-sm leading-relaxed font-medium text-slate-200">{item.desc}</p>
              </div>
              <svg
                className="mt-1 h-5 w-5 shrink-0 text-brand transition-transform group-hover:translate-x-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2.5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
