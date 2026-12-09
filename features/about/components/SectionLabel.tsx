/**
 * About ページ上部の見出しに添える、緑の点つきのラベル（例: "Overview"）。
 * 下の案内セクションの Eyebrow（大文字・字間広め）より控えめにして、ページ上部の落ち着いた印象に合わせる
 */
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 text-sm font-medium text-slate-600 md:text-[15px]">
      <span aria-hidden="true" className="size-2 rounded-full bg-brand" />
      {children}
    </p>
  );
}
