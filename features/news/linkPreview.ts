import "server-only";

import {
  extractStandaloneUrls,
  type LinkPreview,
  type LinkPreviews,
  linkPreviewSchema,
} from "@/components/markdown/linkPreview";
import { SITE_URL } from "@/lib/constants";

/** 1 つのページの取得を待つ時間。記事ページはビルド時に作るため、遅いサイトでビルドを止めないよう短くする */
const FETCH_TIMEOUT_MS = 5000;
/** 読み込む HTML の上限。`</head>` が見つからないページでも、これより先は読まない */
const MAX_HTML_BYTES = 1024 * 1024;
/** 取得元が分かるよう、ボットであることとサイトの URL を名乗る */
const USER_AGENT = `Mozilla/5.0 (compatible; DigitartLinkPreview/1.0; +${SITE_URL})`;

const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 300;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/** meta の content に入っている文字参照（&amp; や &#39; など）を文字に戻す */
function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (entity, body: string) => {
    if (body[0] === "#") {
      const codePoint =
        body[1] === "x" || body[1] === "X"
          ? Number.parseInt(body.slice(2), 16)
          : Number.parseInt(body.slice(1), 10);
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : entity;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? entity;
  });
}

/** 改行や連続する空白を 1 つにまとめ、長すぎる文字列は切り詰める */
function normalizeText(value: string | undefined, maxLength: number): string | undefined {
  const text = value === undefined ? "" : decodeEntities(value).replace(/\s+/g, " ").trim();
  if (text === "") return undefined;
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

/** タグの属性を、名前（小文字）と値の組にする */
function parseAttributes(tag: string): Map<string, string> {
  const attributes = new Map<string, string>();
  for (const match of tag.matchAll(/([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+))/g)) {
    attributes.set(match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attributes;
}

/**
 * HTML の head から OGP（なければ Twitter Card と title・description）を読み取る。
 * 外部のページの HTML なので、読み取った値は linkPreviewSchema で検証し、合わなければ undefined を返す。
 * @param pageUrl 相対パスで書かれた画像の URL を解決するための、HTML を取得したページの URL
 */
export function parseLinkPreview(html: string, pageUrl: string): LinkPreview | undefined {
  const headEnd = html.search(/<\/head\s*>/i);
  const head = headEnd === -1 ? html : html.slice(0, headEnd);

  const meta = new Map<string, string>();
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    const attributes = parseAttributes(tag);
    const key = (attributes.get("property") ?? attributes.get("name"))?.toLowerCase();
    const content = attributes.get("content");
    // 同じ名前の meta が複数あるときは、最初のものを使う（og:image は先頭が代表の画像）
    if (key && content !== undefined && !meta.has(key)) meta.set(key, content);
  }
  const titleTag = /<title\b[^>]*>([^<]*)<\/title\s*>/i.exec(head)?.[1];

  const pick = (...keys: string[]) =>
    keys.map((key) => meta.get(key)).find((value) => value !== undefined && value.trim() !== "");

  const imageUrl = normalizeText(
    pick("og:image:secure_url", "og:image", "og:image:url", "twitter:image", "twitter:image:src"),
    2048,
  );
  let image: string | undefined;
  if (imageUrl) {
    try {
      image = new URL(imageUrl, pageUrl).href;
    } catch {
      image = undefined;
    }
  }

  const candidate = {
    title: normalizeText(pick("og:title", "twitter:title") ?? titleTag, MAX_TITLE_LENGTH),
    description: normalizeText(
      pick("og:description", "twitter:description", "description"),
      MAX_DESCRIPTION_LENGTH,
    ),
    image,
  };
  const result = linkPreviewSchema.safeParse(candidate);
  if (result.success) return result.data;

  // 画像の URL だけが不正（http など）なら、画像なしのカードにする
  const withoutImage = linkPreviewSchema.safeParse({ ...candidate, image: undefined });
  return withoutImage.success ? withoutImage.data : undefined;
}

/** Content-Type か、HTML の先頭の meta から文字コードを読み取る（Shift_JIS などの日本語のサイトのため） */
function detectCharset(contentType: string | null, bytes: Uint8Array): string {
  const fromHeader = /charset=["']?([\w-]+)/i.exec(contentType ?? "")?.[1];
  if (fromHeader) return fromHeader;
  const head = new TextDecoder("latin1").decode(bytes.subarray(0, 4096));
  return /<meta[^>]+charset=["']?([\w-]+)/i.exec(head)?.[1] ?? "utf-8";
}

function decodeHtml(bytes: Uint8Array, contentType: string | null): string {
  try {
    return new TextDecoder(detectCharset(contentType, bytes)).decode(bytes);
  } catch {
    // TextDecoder が知らない文字コード名のときは UTF-8 として読む
    return new TextDecoder().decode(bytes);
  }
}

/**
 * レスポンスの本文を、上限のバイト数か `</head>` までを読む。
 * OGP は head にあるので、残りは読まない（管理画面から呼ぶときに Workers の CPU 時間を使いすぎないため）。
 */
async function readHead(response: Response): Promise<Uint8Array> {
  if (!response.body) return new Uint8Array();
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  // チャンクの境目で `</head` が分かれても見つけられるよう、前のチャンクの末尾と合わせて探す
  let tail = "";
  while (length < MAX_HTML_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    length += value.byteLength;
    const text = tail + new TextDecoder("latin1").decode(value);
    if (/<\/head/i.test(text)) break;
    tail = text.slice(-6);
  }
  await reader.cancel();
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes.subarray(0, MAX_HTML_BYTES);
}

/** IPv4 のアドレスが、ループバック・プライベート・リンクローカルなど、外部の公開されたサイトでない範囲か */
function isNonPublicIpv4(hostname: string): boolean {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(hostname);
  if (!match) return false;
  const [a, b] = match.slice(1).map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    a >= 224
  );
}

/**
 * OGP を取りに行ってよい URL か。
 * 管理画面からは任意の URL を取りに行かせられるので、サーバー自身や内部のネットワーク（localhost・プライベート IP）には接続しない。
 * IPv6 のアドレスを直接書いた URL は、記事で使うことがないので一律で拒否する。
 */
export function isFetchableUrl(url: URL): boolean {
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  if (url.username || url.password) return false;
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  if (hostname === "localhost" || /\.(localhost|local|internal)$/.test(hostname)) return false;
  if (hostname.startsWith("[")) return false;
  return !isNonPublicIpv4(hostname);
}

/** 追いかけるリダイレクトの回数の上限 */
const MAX_REDIRECTS = 5;

/**
 * リダイレクトを 1 回ずつ追いかけて取得する。
 * redirect: "follow" に任せると、リダイレクト先が内部のアドレスでも接続してしまうため、移動先を毎回確かめる。
 */
async function fetchFollowingRedirects(url: string): Promise<{ response: Response; url: string }> {
  const signal = AbortSignal.timeout(FETCH_TIMEOUT_MS);
  let current = new URL(url);
  for (let count = 0; count <= MAX_REDIRECTS; count++) {
    if (!isFetchableUrl(current)) throw new Error("取得できない URL です");
    const response = await fetch(current, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml" },
      redirect: "manual",
      signal,
      // 記事ページは force-static なので、既定では Next.js が fetch の結果をキャッシュする。
      // キャッシュするには本文を最後まで受信するため、</head> で読むのをやめても大きなページを全部読んでしまい、
      // `.next/cache` が残る環境では古い OGP を使い続けることもあるので、キャッシュしない
      cache: "no-store",
    });
    const location = response.headers.get("location");
    if (response.status < 300 || response.status >= 400 || location === null) {
      return { response, url: current.href };
    }
    await response.body?.cancel();
    current = new URL(location, current);
  }
  throw new Error("リダイレクトが多すぎます");
}

/** 1 つの URL のページを取得して、リンクカードの情報を返す。取得・読み取りに失敗したら例外を投げる */
export async function fetchLinkPreview(url: string): Promise<LinkPreview> {
  const { response, url: finalUrl } = await fetchFollowingRedirects(url);
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`HTTP ${response.status}`);
  }
  const contentType = response.headers.get("content-type");
  if (!/html/i.test(contentType ?? "")) {
    await response.body?.cancel();
    throw new Error(`HTML ではありません（${contentType ?? "Content-Type なし"}）`);
  }

  const html = decodeHtml(await readHead(response), contentType);
  const preview = parseLinkPreview(html, finalUrl);
  if (!preview) throw new Error("タイトルが見つかりません");
  return preview;
}

/**
 * 記事本文の、URL だけを書いた段落のリンク先の情報をまとめて取得する。
 * 記事ページはビルド時に作るので、取得はビルドのたびに 1 回だけ行われる。
 * リンク先が落ちていても記事は公開できるよう、失敗した URL は警告を出して除き（文字のリンクのまま表示される）、ビルドは止めない。
 */
export async function getLinkPreviews(markdown: string): Promise<LinkPreviews> {
  const urls = extractStandaloneUrls(markdown);
  const results = await Promise.allSettled(urls.map((url) => fetchLinkPreview(url)));

  const previews: Record<string, LinkPreview> = {};
  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      previews[urls[index]] = result.value;
    } else {
      const reason = result.reason instanceof Error ? result.reason.message : String(result.reason);
      console.warn(`リンクカードの情報を取得できませんでした: ${urls[index]}（${reason}）`);
    }
  });
  return previews;
}
