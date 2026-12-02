// ブランチのプレビュー（preview/worker.ts）の Basic 認証。
// プレビューの URL は公開の PR に載るため、レビュー前の記事や画像を、パスワードを知っているメンバーだけが見られるようにする。
// 通信は常に HTTPS（workers.dev）なので、Basic 認証でもパスワードは経路上で読まれない。

export const PREVIEW_REALM = "Digitart preview";

// 検索エンジンに載せない。認証で守っているが、パスワードが漏れたときの保険として全レスポンスに付ける
export const NO_INDEX = "noindex, nofollow";

const encoder = new TextEncoder();

async function sha256(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

// 比較にかかる時間から、パスワードが何文字目まで合っているかを推測されないようにする。
// 長さの違いも漏らさないよう、ハッシュ（同じ長さ）どうしを最後まで比べる
async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([sha256(a), sha256(b)]);
  let diff = 0;
  for (let i = 0; i < hashA.length; i++) {
    diff |= hashA[i] ^ hashB[i];
  }
  return diff === 0;
}

/**
 * Authorization ヘッダーの Basic 認証のパスワードが、期待するパスワードと一致するかを返す。
 * ユーザー名は見ない（メンバーに伝えるのはパスワードだけにするため）。
 */
export async function isAuthorized(
  authorization: string | null,
  expectedPassword: string,
): Promise<boolean> {
  if (!authorization || !expectedPassword) {
    return false;
  }
  const match = /^Basic\s+([A-Za-z0-9+/=]+)\s*$/i.exec(authorization);
  if (!match) {
    return false;
  }
  let decoded: string;
  try {
    // ブラウザは charset="UTF-8" を指定すると UTF-8 で送るので、バイト列から UTF-8 として読む
    const bytes = Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0));
    decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return false;
  }
  const separator = decoded.indexOf(":");
  if (separator === -1) {
    return false;
  }
  return timingSafeEqual(decoded.slice(separator + 1), expectedPassword);
}

/** 認証を求める 401 のレスポンス */
export function unauthorizedResponse(): Response {
  return new Response("プレビューを見るにはパスワードが必要です。\n", {
    status: 401,
    headers: {
      "WWW-Authenticate": `Basic realm="${PREVIEW_REALM}", charset="UTF-8"`,
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": NO_INDEX,
    },
  });
}

/** パスワードが設定されていないときのレスポンス。設定漏れのときに、守らずに公開してしまわないよう、閉じた側に倒す */
export function notConfiguredResponse(): Response {
  return new Response("プレビューのパスワード（PREVIEW_PASSWORD）が設定されていません。\n", {
    status: 503,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": NO_INDEX,
    },
  });
}

/**
 * 認証付きのレスポンスを、共有キャッシュ（プロキシや CDN）に保存させないよう、Cache-Control を private にする。
 * RFC 9111 3.5 では、public や s-maxage が付いていると、Authorization 付きのリクエストへのレスポンスでも共有キャッシュに保存できるため、
 * それらを取り除く。max-age など、ブラウザのキャッシュについての指定は残す
 */
export function toPrivateCacheControl(value: string | null): string {
  const kept = (value ?? "")
    .split(",")
    .map((directive) => directive.trim())
    .filter((directive) => {
      const name = directive.split("=")[0].trim().toLowerCase();
      return name !== "" && name !== "public" && name !== "private" && name !== "s-maxage";
    });
  return ["private", ...kept].join(", ");
}

/**
 * 認証を通ったレスポンスに、X-Robots-Tag と private な Cache-Control を付ける
 * （ヘッダーが変更できないレスポンスもあるので作り直す）
 */
export function withPreviewHeaders(response: Response): Response {
  const copy = new Response(response.body, response);
  copy.headers.set("X-Robots-Tag", NO_INDEX);
  copy.headers.set("Cache-Control", toPrivateCacheControl(copy.headers.get("Cache-Control")));
  return copy;
}
