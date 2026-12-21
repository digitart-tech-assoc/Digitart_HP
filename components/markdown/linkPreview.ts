import { z } from "zod";

import type { Element, Root } from "hast";

/**
 * リンクカードに表示する、リンク先のページの情報（OGP）。
 * 外部のページから取ってきた値なので、使う前に linkPreviewSchema で検証する。
 */
export const linkPreviewSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1).optional(),
  /** カードの画像。http の画像は混在コンテンツで読み込まれないため https だけにする */
  image: z.url({ protocol: /^https$/ }).optional(),
});

export type LinkPreview = z.infer<typeof linkPreviewSchema>;

/** 記事に書かれた URL ごとのリンクカードの情報。キーは normalizeUrl で正規化した URL */
export type LinkPreviews = Readonly<Record<string, LinkPreview>>;

const HTTP_URL = /^https?:\/\//;

/**
 * URL を正規化する（http・https 以外や、URL として読めないものは undefined）。
 * Markdown の変換ではリンクの href だけがパーセントエンコードされる（`日本` → `%E6%97%A5%E6%9C%AC`）ため、
 * 書かれたままの文字列と href を比べたり、取得した情報を引いたりするときは、両方をこれでそろえる。
 * 日本語のドメインも punycode（`xn--...`）にそろう。
 */
export function normalizeUrl(value: string): string | undefined {
  if (!HTTP_URL.test(value)) return undefined;
  try {
    return new URL(value).href;
  } catch {
    return undefined;
  }
}

/**
 * 段落（または箇条書きの項目）が「URL だけを書いたもの」なら、その URL（normalizeUrl で正規化したもの）を返す。
 * 中身がリンク 1 つだけで、リンクの文字が URL そのもの（`https://...` や `<https://...>` の自動リンク）のときに限る。
 * `[参考資料](https://...)` のように文字を付けたリンクは、書き手が文字のリンクとして置いたものなのでカードにしない。
 */
export function standaloneLinkOf(block: Element | undefined): string | undefined {
  if (!block) return undefined;
  const children = block.children.filter(
    (child) => !(child.type === "text" && child.value.trim() === ""),
  );
  if (children.length !== 1) return undefined;
  const [link] = children;
  if (link.type !== "element" || link.tagName !== "a") return undefined;

  const href = link.properties.href;
  if (typeof href !== "string") return undefined;
  const [text, ...rest] = link.children;
  if (rest.length > 0 || text?.type !== "text") return undefined;
  // href はエンコードされ、文字は書かれたままなので、正規化してから比べる
  const url = normalizeUrl(href);
  return url !== undefined && url === normalizeUrl(text.value) ? url : undefined;
}

/** URL（normalizeUrl で正規化したもの）が X の投稿 URL なら、公式ウィジェットに渡す投稿 URL を返す */
export function xPostUrlFromUrl(url: string): string | undefined {
  const parsed = new URL(url);
  if (
    parsed.protocol !== "https:" ||
    !["x.com", "www.x.com", "twitter.com", "www.twitter.com"].includes(parsed.hostname) ||
    parsed.port !== "" ||
    parsed.username !== "" ||
    parsed.password !== ""
  ) {
    return undefined;
  }

  const postId = /^\/[^/]+\/status\/(\d+)(?:\/.*)?$/.exec(parsed.pathname)?.[1];
  return postId ? `https://x.com/i/status/${postId}` : undefined;
}

/** URL だけの段落・項目が X の投稿 URL なら、公式ウィジェットに渡す投稿 URL を返す */
export function xPostUrlOf(block: Element | undefined): string | undefined {
  const url = standaloneLinkOf(block);
  return url ? xPostUrlFromUrl(url) : undefined;
}

/**
 * 「URL だけを書いた段落」と、詰めて書いた箇条書きの「URL だけの項目」（段落を作らず li の直下にリンクが入る）に、
 * カードにする印を付ける rehype プラグイン。
 * - dataLinkCard: 正規化した URL
 * - dataLinkCardNested: 箇条書き・引用の中にあるとき true（カードの余白を小さくするため）
 * 記事の HTML で印を付けられないよう、サニタイズの後に通し、先にすべての要素から印を消す。
 */
export function rehypeMarkLinkCards() {
  const mark = (parent: Root | Element, nested: boolean) => {
    for (const child of parent.children) {
      if (child.type !== "element") continue;
      delete child.properties.dataLinkCard;
      delete child.properties.dataLinkCardNested;
      if (child.tagName === "p" || child.tagName === "li") {
        const url = standaloneLinkOf(child);
        if (url !== undefined) {
          child.properties.dataLinkCard = url;
          if (nested || child.tagName === "li") child.properties.dataLinkCardNested = true;
        }
      }
      mark(child, nested || child.tagName === "li" || child.tagName === "blockquote");
    }
  };
  return (tree: Root) => mark(tree, false);
}

/** URL だけの段落・項目に、X の公式埋め込みを描画する印を付ける */
export function rehypeMarkXPostEmbeds() {
  const mark = (parent: Root | Element) => {
    for (const child of parent.children) {
      if (child.type !== "element") continue;
      delete child.properties.dataXPostEmbed;
      if (child.tagName === "p" || child.tagName === "li") {
        const url = xPostUrlOf(child);
        if (url !== undefined) child.properties.dataXPostEmbed = url;
      }
      mark(child);
    }
  };
  return (tree: Root) => mark(tree);
}

const FENCE = /^\s*(`{3,}|~{3,})/;
const URL_ONLY_LINE = /^\s*<?(https?:\/\/[^\s<>]+?)>?\s*$/;
/** 行頭の引用（`>`）と箇条書きの記号（`-`・`*`・`+`・`1.`・`1)`）。入れ子のものも順に取り除く */
const CONTAINER_MARKER = /^\s*(?:>\s?|(?:[-*+]|\d{1,9}[.)])\s+)/;

/** 行頭の引用・箇条書きの記号を取り除き、中身だけにする */
function stripContainerMarkers(line: string): string {
  let rest = line;
  for (let match = CONTAINER_MARKER.exec(rest); match; match = CONTAINER_MARKER.exec(rest)) {
    rest = rest.slice(match[0].length);
  }
  return rest;
}

/**
 * Markdown から、URL だけを書いた行（箇条書き・引用の中を含む）の URL を、normalizeUrl で正規化して重複なく取り出す（コードブロックの中は除く）。
 * OGP を取りに行く URL を決めるためのもので、実際にカードにするかは描画時に standaloneLinkOf で決める。
 * ここで多めに拾っても、カードにならない URL の OGP を取りに行くだけで表示は変わらない。
 * ただし X の投稿 URL はカードにせず公式ウィジェットで表示するため、OGP を取りに行かない
 * （管理画面で 1 回に取得する件数の枠を使わず、取得の結果でプレビューの埋め込みが読み込み直されないようにする）。
 */
export function extractStandaloneUrls(markdown: string): string[] {
  const urls = new Set<string>();
  let fence: string | undefined;
  for (const rawLine of markdown.split(/\r?\n/)) {
    // 箇条書き・引用の中に書いた URL やコードブロックも拾えるよう、行頭の記号を外してから見る
    const line = stripContainerMarkers(rawLine);
    const fenceMatch = FENCE.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (fence === undefined) {
        fence = marker;
      } else if (marker[0] === fence[0] && marker.length >= fence.length) {
        fence = undefined;
      }
      continue;
    }
    if (fence !== undefined) continue;
    const written = URL_ONLY_LINE.exec(line)?.[1];
    const url = written === undefined ? undefined : normalizeUrl(written);
    if (url && xPostUrlFromUrl(url) === undefined) urls.add(url);
  }
  return [...urls];
}
