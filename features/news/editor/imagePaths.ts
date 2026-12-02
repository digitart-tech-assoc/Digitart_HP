/**
 * 記事本文の画像パスの判定。
 *
 * 本文に `images/a.png` のような相対パスを書くと、ブラウザは表示しているページの URL を基準に解決するため、
 * エディタ（/admin/news/...）でも記事ページ（/news/<slug>）でも 404 になる。
 * また `data:` や `blob:` は Markdown のサニタイズ（既定では http/https のみ許可）で消えるため表示されない。
 * プレビューは入力のたびに描き直すため、404 リクエストの抑止と気づかないままの公開を防ぐために使う。
 */

/** そのまま読み込んでよい画像の src か（サイト内の絶対パス、または http/https の外部 URL） */
export function isLoadableImageSrc(src: string): boolean {
  const trimmed = src.trim();
  return /^(\/|https?:\/\/)/i.test(trimmed);
}

/** コードブロックとインラインコードを取り除く（コードの例として書いた画像記法を、警告の対象にしないため） */
function stripCode(content: string): string {
  return content
    .replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[^\n]*$|(?![\s\S]))/gm, "")
    .replace(/(`+)(?:(?!\r?\n[ \t]*\r?\n)[\s\S])*?\1/g, "");
}

/** Markdown の画像記法 `![alt](src "title")` と HTML の `<img src="...">` から src を取り出す */
function extractImageSrcs(content: string): string[] {
  const text = stripCode(content);
  const srcs: string[] = [];
  // 代替テキストに ] を含む場合（\] でエスケープ）にも対応する。src は <...> で囲む書き方も受け付ける
  for (const match of text.matchAll(/!\[(?:\\.|[^\]\\])*\]\(\s*(<[^>\n]*>|[^\s)]+)/g)) {
    srcs.push(match[1].replace(/^<|>$/g, ""));
  }
  for (const match of text.matchAll(
    /<img\b[^>]*?\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
  )) {
    srcs.push(match[1] ?? match[2] ?? match[3]);
  }
  return srcs;
}

/** 本文中の、表示できない（相対パスやデータ URL などの）画像の src を重複なく返す */
export function findUnloadableImageSrcs(content: string): string[] {
  return [
    ...new Set(
      extractImageSrcs(content).filter((src) => src.trim() !== "" && !isLoadableImageSrc(src)),
    ),
  ];
}
