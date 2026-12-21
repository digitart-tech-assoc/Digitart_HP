import Link from "next/link";
import { type ReactNode, useMemo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import "katex/dist/katex.min.css";
import { CodeBlock } from "@/components/markdown/CodeBlock";
import { LinkCard } from "@/components/markdown/LinkCard";
import {
  type LinkPreviews,
  rehypeMarkLinkCards,
  rehypeMarkXPostEmbeds,
} from "@/components/markdown/linkPreview";
import {
  IFRAME_ALLOW,
  markdownSanitizeSchema,
  rehypeAllowedIframes,
  rehypePrefixFragmentLinks,
} from "@/components/markdown/sanitizeSchema";
import { XPostEmbed } from "@/components/markdown/XPostEmbed";

import type { Element, Root } from "hast";

/**
 * 本文のリンクのクラス。
 * 文章の中に書いた長い URL は区切れる位置がなく、スマホ幅で本文からはみ出すため、どこでも折り返せるようにする（wrap-anywhere）
 */
const LINK_CLASS = {
  article:
    "font-bold text-brand-700 underline decoration-brand-200 underline-offset-4 transition-all wrap-anywhere hover:text-brand-800 hover:decoration-brand-500",
  document:
    "text-slate-900 underline decoration-slate-300 underline-offset-4 transition-colors wrap-anywhere hover:decoration-slate-600",
};

const HEADING_TAGS = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;

/** h1〜h6 のタグ名なら、そのレベル（1〜6）を返す */
function headingLevelOf(tagName: string): number | undefined {
  const index = (HEADING_TAGS as readonly string[]).indexOf(tagName);
  return index === -1 ? undefined : index + 1;
}

/**
 * 記事の見出しを、ページの記事タイトル（h1）の下にレベルを飛ばさずに並ぶよう割り当てる rehype プラグイン。
 * 本文で使われている見出しのレベルを、上から順に h2・h3・h4… と詰めて割り当てる。
 * - `#` から書く記事も、`##`・`###` から書く記事も、一番上の見出しは h2 になる
 * - 使っていないレベルは詰める（`#` の次が `###` でも h2 → h3）
 * - 6 種類すべてを使ったときだけ、最も深い 2 つが h6 になる（h1 の下に 6 段は収まらないため）
 * 割り当てたレベルは見出しの dataHeadingLevel に入れ、見た目（クラス）は Markdown のレベルのまま変えない。
 * 記事の HTML で dataHeadingLevel を書けないよう、サニタイズの後に通す（許可リストには入れない）。
 * 脚注の見出し（remark-gfm が作る、画面には出ない h2）は数えない。
 */
function rehypeArticleHeadingLevels() {
  return (tree: Root) => {
    const headings: { node: Element; level: number }[] = [];
    const collect = (parent: Root | Element) => {
      for (const child of parent.children) {
        if (child.type !== "element") continue;
        if (child.tagName === "section" && child.properties.dataFootnotes !== undefined) continue;
        const level = headingLevelOf(child.tagName);
        if (level !== undefined) headings.push({ node: child, level });
        collect(child);
      }
    };
    collect(tree);

    const levels = [...new Set(headings.map(({ level }) => level))].sort((a, b) => a - b);
    for (const { node, level } of headings) {
      node.properties.dataHeadingLevel = Math.min(levels.indexOf(level) + 2, HEADING_TAGS.length);
    }
  };
}

type MarkdownRendererProps = {
  /** 表示する Markdown 文字列 */
  content: string;
  /**
   * すべてのリンクを新しいタブで開く。
   * 管理画面のプレビューで、リンクをクリックして編集中の内容が消えるのを防ぐために使う。
   */
  openLinksInNewTab?: boolean;
  /**
   * 画像の URL を差し替える。
   * 管理画面のプレビューで、まだアップロードされていない画像を表示するために使う。
   * undefined を返すと src を付けず、画像を読み込まない（代替テキストだけを表示する）。
   */
  resolveImageSrc?: (src: string) => string | undefined;
  /**
   * 見た目の種類。
   * - article（既定）: ニュース記事。見出しの装飾やブランドカラーのマーカーを付ける
   * - document: 規約などの文書。ブランドカラーや装飾を使わず、条文の見出し（h4）と番号付きリストを読みやすくする
   */
  variant?: "article" | "document";
  /**
   * URL だけを書いた段落をリンクカードにするための、URL ごとのリンク先の情報（OGP）。
   * 情報のない URL（取得に失敗した・管理画面のプレビューで渡していない）は、文字のリンクのまま表示する。
   */
  linkPreviews?: LinkPreviews;
};

type ComponentsOptions = Required<Pick<MarkdownRendererProps, "openLinksInNewTab" | "variant">> &
  Pick<MarkdownRendererProps, "resolveImageSrc" | "linkPreviews">;

/** Markdown の要素ごとに、描画する部品を作る */
function createComponents({
  openLinksInNewTab,
  resolveImageSrc,
  variant,
  linkPreviews,
}: ComponentsOptions): Components {
  const linkClass = LINK_CLASS[variant];

  /**
   * Markdown の見出し（# の数が level）を描画する部品を作る。クラスは Markdown のレベルで決める。
   * 記事では、ページ側で記事タイトルを h1 にしているため、remarkArticleHeadingLevels が割り当てたレベルのタグで出力する。
   * 規約などの文書は本文の # がページの見出しになるので、Markdown のレベルのまま出力する
   */
  const heading = (level: number, className?: string, marker?: ReactNode): Components["h1"] =>
    function Heading({ node, children, ...props }) {
      // 割り当てたレベルが 1〜6 の整数でなければ、Markdown のレベルのまま出力する
      const assignedLevel = Number(node?.properties.dataHeadingLevel);
      const outputLevel =
        Number.isInteger(assignedLevel) &&
        assignedLevel >= 1 &&
        assignedLevel <= HEADING_TAGS.length
          ? assignedLevel
          : level;
      // 割り当て用の属性は HTML に出さない
      const { "data-heading-level": _outputLevel, ...rest } = props as typeof props & {
        "data-heading-level"?: unknown;
      };
      const Tag = HEADING_TAGS[outputLevel - 1];
      return (
        <Tag className={className} {...rest}>
          {marker}
          {children}
        </Tag>
      );
    };

  /**
   * rehypeMarkLinkCards が印を付けた段落・項目なら、リンクカードを返す（リンク先の情報がなければ null）。
   * 印の属性は HTML に出さないよう、取り除いた props も返す
   */
  function linkCardOf<P extends object>(node: Element | undefined, props: P) {
    const {
      "data-link-card": _linkCard,
      "data-link-card-nested": _nested,
      "data-x-post-embed": _xPostEmbed,
      ...rest
    } = props as P & {
      "data-link-card"?: unknown;
      "data-link-card-nested"?: unknown;
      "data-x-post-embed"?: unknown;
    };
    const url = node?.properties.dataLinkCard;
    const card =
      typeof url === "string" && linkPreviews && Object.hasOwn(linkPreviews, url) ? (
        <LinkCard
          url={url}
          preview={linkPreviews[url]}
          nested={node?.properties.dataLinkCardNested === true}
        />
      ) : null;
    return { card, rest };
  }

  /** X の公式ウィジェットを表示する。部品は URL ごとに作り直し、URL を書き換えたときに前の投稿が残らないようにする */
  const xPostEmbed = (url: string) => <XPostEmbed key={url} url={url} linkClass={linkClass} />;

  const components: Components = {
    h1: heading(
      1,
      "mt-6 mb-4 border-b-2 border-slate-100 pb-3 text-2xl font-extrabold text-slate-900 md:text-3xl",
    ),
    h2: heading(
      2,
      "mt-8 mb-3 border-b border-slate-100 pb-2 text-xl font-bold text-slate-900 md:text-2xl",
    ),
    h3: heading(
      3,
      "mt-6 mb-3 flex items-center gap-2 text-lg font-bold text-slate-900 md:text-xl",
      <span className="inline-block h-6 w-1.5 rounded-full bg-brand-500"></span>,
    ),
    // h4〜h6 は記事では装飾しないが、出力するレベルを変えるために登録する
    h4: heading(4),
    h5: heading(5),
    h6: heading(6),
    p: ({ node, ...props }) => {
      const { card, rest } = linkCardOf(node, props);
      const xPostUrl = node?.properties.dataXPostEmbed;
      if (typeof xPostUrl === "string") return xPostEmbed(xPostUrl);
      if (card) return card;
      return <p className="mb-5 text-base leading-relaxed font-medium text-slate-700" {...rest} />;
    },
    a: ({ node, href, children, ...props }) => {
      if (!href) {
        return (
          <span className={linkClass} {...props}>
            {children}
          </span>
        );
      }
      const isExternal = /^https?:\/\//.test(href);
      if (isExternal || openLinksInNewTab) {
        return (
          <a href={href} className={linkClass} target="_blank" rel="noopener noreferrer" {...props}>
            {children}
          </a>
        );
      }
      return (
        <Link href={href} className={linkClass} {...props}>
          {children}
        </Link>
      );
    },
    iframe: ({ node, ...props }) => (
      <iframe
        title="埋め込みコンテンツ"
        className="my-6 w-full max-w-full rounded-xl border-0"
        {...props}
        // 埋め込み先に渡す権限は記事側では決めさせず、固定の値にする
        allow={IFRAME_ALLOW}
      />
    ),
    ul: ({ node, ...props }) => (
      <ul
        className="mb-5 ml-6 list-outside list-disc space-y-1.5 font-medium text-slate-700 marker:text-brand-600"
        {...props}
      />
    ),
    ol: ({ node, ...props }) => (
      <ol
        className="mb-5 ml-6 list-outside list-decimal space-y-1.5 font-medium text-slate-700 marker:font-mono marker:text-brand-600"
        {...props}
      />
    ),
    li: ({ node, ...props }) => {
      // 詰めて書いた箇条書きの「URL だけの項目」は、項目の中にカードを置く（箇条書きの記号は残す）
      const { card, rest } = linkCardOf(node, props);
      const xPostUrl = node?.properties.dataXPostEmbed;
      return (
        <li className="pl-1 leading-relaxed" {...rest}>
          {typeof xPostUrl === "string" ? xPostEmbed(xPostUrl) : (card ?? rest.children)}
        </li>
      );
    },
    blockquote: ({ node, ...props }) => (
      <blockquote
        className="my-4 rounded-r-xl border-l-4 border-brand-400 bg-brand-50/50 py-1.5 pl-4 font-medium text-slate-600 italic"
        {...props}
      />
    ),
    code: ({ node, className, children, ref, ...props }) => {
      const match = /language-(\w+)/.exec(className || "");
      return match ? (
        <CodeBlock language={match[1]}>{children}</CodeBlock>
      ) : (
        <code
          className="rounded-md border border-slate-200 bg-slate-100 px-2 py-1 font-mono text-sm break-words text-slate-800"
          {...props}
        >
          {children}
        </code>
      );
    },
    img: ({ node, alt, src, ...props }) => {
      const resolvedSrc = typeof src === "string" && resolveImageSrc ? resolveImageSrc(src) : src;
      return (
        <span className="mx-auto my-10 block w-fit max-w-full overflow-hidden rounded-2xl border border-slate-200 shadow-md">
          {/* 記事画像はサイズが不定のため next/image ではなく img を使う */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="!m-0 h-auto max-h-96 w-auto max-w-full object-cover"
            src={resolvedSrc}
            alt={alt || "記事内画像"}
            {...props}
            // lazy でない img には React が画像のプリロードを出力し、それが RSC ペイロードにも入る。
            // 記事一覧の <Link> が記事ページを先読みすると、開いていない記事の画像まで読み込まれるため、
            // 1 枚目も含めてすべて lazy にする（表示範囲にある画像は、レイアウトが終わるとすぐ読み込まれる）
            loading="lazy"
            decoding="async"
          />
        </span>
      );
    },
    hr: ({ node, ...props }) => (
      <hr className="my-10 border-t-2 border-dashed border-slate-100" {...props} />
    ),
    // Tailwind の preflight で表の罫線が消えるため、表の部品ごとに見た目を付ける。
    // 列が多い表でも本文の幅を超えて崩れないよう、表だけを横スクロールさせる
    table: ({ node, ...props }) => (
      <div className="mb-5 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full border-collapse text-sm text-slate-700 md:text-base" {...props} />
      </div>
    ),
    thead: ({ node, ...props }) => (
      <thead className="border-b border-slate-200 bg-slate-50" {...props} />
    ),
    tr: ({ node, ...props }) => (
      <tr className="border-b border-slate-200 last:border-b-0" {...props} />
    ),
    th: ({ node, ...props }) => (
      <th
        className="border-r border-slate-200 px-4 py-2.5 text-left font-bold text-slate-900 last:border-r-0"
        {...props}
      />
    ),
    td: ({ node, ...props }) => (
      <td
        className="border-r border-slate-200 px-4 py-2.5 font-medium last:border-r-0"
        {...props}
      />
    ),
  };

  /*
   * 文書向けでは、ブランドカラーや装飾（h3 のバー・引用の背景など）を使わず、番号付きリストを等幅フォントにしない。
   * 入れ子のリストは親の項目の中に収まるよう、下の余白をなくして項目の間隔だけ空ける
   */
  if (variant === "document") {
    components.h3 = heading(3, "mt-8 mb-3 text-lg font-bold text-slate-900 md:text-xl");
    // 規約では条の見出しに h4 を使うため、スマートフォンでも本文より大きくする
    components.h4 = heading(4, "mt-6 mb-2 text-lg font-bold text-slate-900");
    components.p = ({ node, ...props }) => (
      <p className="mb-3 text-base leading-relaxed text-slate-700" {...props} />
    );
    components.ul = ({ node, ...props }) => (
      <ul
        className="mb-3 ml-6 list-outside list-disc space-y-1.5 text-slate-700 marker:text-slate-500 in-[li]:mt-1.5 in-[li]:mb-0"
        {...props}
      />
    );
    components.ol = ({ node, ...props }) => (
      <ol
        className="mb-3 ml-6 list-outside list-decimal space-y-1.5 text-slate-700 marker:text-slate-500 in-[li]:mt-1.5 in-[li]:mb-0"
        {...props}
      />
    );
    components.blockquote = ({ node, ...props }) => (
      <blockquote className="my-4 border-l-4 border-slate-200 pl-4 text-slate-600" {...props} />
    );
    components.hr = ({ node, ...props }) => (
      <hr className="my-8 border-t border-slate-200" {...props} />
    );
  }

  return components;
}

/**
 * 記事本文の Markdown を表示する。
 * 公開ページと管理画面のプレビューで同じ見た目になるよう、両方からこのコンポーネントを使う。
 */
export function MarkdownRenderer({
  content,
  openLinksInNewTab = false,
  resolveImageSrc,
  variant = "article",
  linkPreviews,
}: MarkdownRendererProps) {
  // 部品が描画のたびに新しい関数になると、React が別の部品とみなして中身を作り直す。
  // 管理画面のプレビューで 1 文字入力するたびに X の埋め込みが読み込み直されないよう、props が変わるまで同じ部品を使う
  const components = useMemo(
    () => createComponents({ openLinksInNewTab, resolveImageSrc, variant, linkPreviews }),
    [openLinksInNewTab, resolveImageSrc, variant, linkPreviews],
  );

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      // 脚注の id には remark-rehype では接頭辞を付けず、サニタイズで付けた接頭辞にリンクを合わせる（rehypePrefixFragmentLinks）
      remarkRehypeOptions={{ clobberPrefix: "" }}
      // 本文の HTML は許可リストで絞ってから描画する。KaTeX の出力は許可リストに含めないよう、サニタイズの後に作る
      rehypePlugins={[
        rehypeRaw,
        [rehypeSanitize, markdownSanitizeSchema],
        rehypePrefixFragmentLinks,
        rehypeAllowedIframes,
        ...(variant === "article"
          ? [rehypeArticleHeadingLevels, rehypeMarkLinkCards, rehypeMarkXPostEmbeds]
          : []),
        rehypeKatex,
      ]}
      components={components}
    >
      {content}
    </ReactMarkdown>
  );
}
