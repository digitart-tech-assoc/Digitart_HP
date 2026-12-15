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
 * 段落がリンクカードにする「URL だけを書いた段落」なら、その URL（normalizeUrl で正規化したもの）を返す。
 * 中身がリンク 1 つだけで、リンクの文字が URL そのもの（`https://...` や `<https://...>` の自動リンク）のときに限る。
 * `[参考資料](https://...)` のように文字を付けたリンクは、書き手が文字のリンクとして置いたものなのでカードにしない。
 * 本文の最上位の段落かどうかはここでは見ない（rehypeMarkLinkCardParagraphs が決める）。
 */
export function standaloneLinkOf(paragraph: Element | undefined): string | undefined {
  if (!paragraph) return undefined;
  const children = paragraph.children.filter(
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

/**
 * 本文の最上位にある「URL だけを書いた段落」に、カードにする印（dataLinkCard）を付ける rehype プラグイン。
 * 箇条書きや引用の中の URL は、文章の一部として書かれていることが多く、中に大きなカードを置くと崩れるのでカードにしない
 * （OGP を取りに行く URL を決める extractStandaloneUrls も、行頭に URL がある行だけを拾うのでそろう）。
 * 記事の HTML で印を付けられないよう、サニタイズの後に通し、最上位以外に付いた印は消す。
 */
export function rehypeMarkLinkCardParagraphs() {
  const clear = (parent: Root | Element) => {
    for (const child of parent.children) {
      if (child.type !== "element") continue;
      delete child.properties.dataLinkCard;
      clear(child);
    }
  };
  return (tree: Root) => {
    clear(tree);
    for (const child of tree.children) {
      if (child.type !== "element" || child.tagName !== "p") continue;
      const url = standaloneLinkOf(child);
      if (url !== undefined) child.properties.dataLinkCard = url;
    }
  };
}

const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const URL_ONLY_LINE = /^ {0,3}<?(https?:\/\/[^\s<>]+?)>?\s*$/;

/**
 * Markdown から、URL だけを書いた行の URL を、normalizeUrl で正規化して重複なく取り出す（コードブロックの中は除く）。
 * OGP を取りに行く URL を決めるためのもので、実際にカードにするかは描画時に standaloneLinkOf で決める。
 * ここで多めに拾っても、カードにならない URL の OGP を取りに行くだけで表示は変わらない。
 */
export function extractStandaloneUrls(markdown: string): string[] {
  const urls = new Set<string>();
  let fence: string | undefined;
  for (const line of markdown.split(/\r?\n/)) {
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
    if (url) urls.add(url);
  }
  return [...urls];
}
