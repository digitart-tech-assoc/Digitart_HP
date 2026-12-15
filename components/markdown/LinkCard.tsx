import type { LinkPreview } from "@/components/markdown/linkPreview";
import { cardClassName } from "@/components/ui/Card";

type LinkCardProps = {
  /** リンク先の URL（記事に書かれたもの） */
  url: string;
  preview: LinkPreview;
  /** 箇条書き・引用の中に置くとき true。上下の余白を小さくする */
  nested?: boolean;
};

/**
 * 記事本文に URL だけを書いた段落を、リンク先のタイトル・説明・画像をまとめたカードで表示する。
 * サイト名には、リンク先が名乗る og:site_name ではなく URL のホスト名を出す（実際の移動先が分かるように）。
 */
export function LinkCard({ url, preview, nested = false }: LinkCardProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cardClassName({
        padding: "none",
        interactive: true,
        // 箇条書き・引用の中でも同じ見た目になるよう、親の太さ（font-medium）と斜体を打ち消す
        className: `${nested ? "my-3" : "my-6"} flex overflow-hidden font-normal not-italic`,
      })}
    >
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 p-4 md:p-5">
        <span className="line-clamp-2 text-sm leading-snug font-bold text-slate-900 md:text-base">
          {preview.title}
        </span>
        {preview.description && (
          <span className="line-clamp-2 text-xs leading-relaxed text-slate-500 md:text-sm">
            {preview.description}
          </span>
        )}
        <span className="truncate text-xs font-medium text-slate-500">{new URL(url).hostname}</span>
      </span>
      {preview.image && (
        // 画像の比率はリンク先次第で選べないため、画像を枠に重ねて置き（absolute）、カードの高さは文字の側だけで決める。
        // 縦長・正方形の画像でもカードが縦に伸びず、object-cover で枠に合わせて切り抜かれる
        <span className="relative w-28 shrink-0 border-l border-slate-100 bg-slate-50 md:w-52">
          {/* 外部サイトの画像で大きさが不定のため next/image ではなく img を使う。タイトルと同じ内容なので alt は空にする */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            // 本文の画像と同じく、記事ページの先読みで読み込まれないよう lazy にする
            loading="lazy"
            decoding="async"
          />
        </span>
      )}
    </a>
  );
}
