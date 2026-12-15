import { z } from "zod";

import type { Element } from "hast";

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

/** 記事に書かれた URL ごとのリンクカードの情報 */
export type LinkPreviews = Readonly<Record<string, LinkPreview>>;

const HTTP_URL = /^https?:\/\//;

/**
 * 段落がリンクカードにする「URL だけを書いた段落」なら、その URL を返す。
 * 中身がリンク 1 つだけで、リンクの文字が URL そのもの（`https://...` や `<https://...>` の自動リンク）のときに限る。
 * `[参考資料](https://...)` のように文字を付けたリンクは、書き手が文字のリンクとして置いたものなのでカードにしない。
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
  if (typeof href !== "string" || !HTTP_URL.test(href)) return undefined;
  const [text, ...rest] = link.children;
  if (rest.length > 0 || text?.type !== "text" || text.value !== href) return undefined;
  return href;
}

const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const URL_ONLY_LINE = /^ {0,3}<?(https?:\/\/[^\s<>]+?)>?\s*$/;

/**
 * Markdown から、URL だけを書いた行の URL を重複なく取り出す（コードブロックの中は除く）。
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
    const url = URL_ONLY_LINE.exec(line)?.[1];
    if (url) urls.add(url);
  }
  return [...urls];
}
