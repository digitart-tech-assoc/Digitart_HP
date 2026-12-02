import { describe, expect, it } from "vitest";

import {
  isAuthorized,
  NO_INDEX,
  notConfiguredResponse,
  PREVIEW_REALM,
  unauthorizedResponse,
  withNoIndex,
} from "./basicAuth";

function basic(credentials: string): string {
  const bytes = new TextEncoder().encode(credentials);
  return `Basic ${btoa(String.fromCharCode(...bytes))}`;
}

describe("isAuthorized", () => {
  it("パスワードが一致すれば通す（ユーザー名は問わない）", async () => {
    expect(await isAuthorized(basic("digitart:s3cret"), "s3cret")).toBe(true);
    expect(await isAuthorized(basic(":s3cret"), "s3cret")).toBe(true);
  });

  it("パスワードに : を含んでも、最初の : より後をパスワードとして扱う", async () => {
    expect(await isAuthorized(basic("user:a:b"), "a:b")).toBe(true);
  });

  it("UTF-8 のパスワードも比べられる", async () => {
    expect(await isAuthorized(basic("user:パスワード"), "パスワード")).toBe(true);
  });

  it("パスワードが違えば通さない", async () => {
    expect(await isAuthorized(basic("user:wrong"), "s3cret")).toBe(false);
    expect(await isAuthorized(basic("user:s3cre"), "s3cret")).toBe(false);
    expect(await isAuthorized(basic("user:s3cret "), "s3cret")).toBe(false);
  });

  it("ヘッダーがない・形式が違うときは通さない", async () => {
    expect(await isAuthorized(null, "s3cret")).toBe(false);
    expect(await isAuthorized("", "s3cret")).toBe(false);
    expect(await isAuthorized("Bearer s3cret", "s3cret")).toBe(false);
    expect(await isAuthorized("Basic !!!", "s3cret")).toBe(false);
    // : を含まない
    expect(await isAuthorized(basic("s3cret"), "s3cret")).toBe(false);
    // UTF-8 として読めないバイト列
    expect(await isAuthorized(`Basic ${btoa("\xff\xfe:\xff")}`, "s3cret")).toBe(false);
  });

  it("期待するパスワードが空なら、空のパスワードでも通さない", async () => {
    expect(await isAuthorized(basic("user:"), "")).toBe(false);
  });

  it("Basic の大文字・小文字は問わない", async () => {
    const header = basic("user:s3cret").replace("Basic", "basic");
    expect(await isAuthorized(header, "s3cret")).toBe(true);
  });
});

describe("レスポンス", () => {
  it("401 は Basic 認証を求め、noindex を付ける", () => {
    const response = unauthorizedResponse();
    expect(response.status).toBe(401);
    expect(response.headers.get("WWW-Authenticate")).toBe(
      `Basic realm="${PREVIEW_REALM}", charset="UTF-8"`,
    );
    expect(response.headers.get("X-Robots-Tag")).toBe(NO_INDEX);
  });

  it("パスワードが未設定なら 503 にする", () => {
    const response = notConfiguredResponse();
    expect(response.status).toBe(503);
    expect(response.headers.get("X-Robots-Tag")).toBe(NO_INDEX);
  });

  it("withNoIndex は、ステータスと元のヘッダーを残して noindex を付ける", async () => {
    const original = new Response("body", {
      status: 404,
      headers: { "Cache-Control": "public, max-age=60" },
    });
    const response = withNoIndex(original);
    expect(response.status).toBe(404);
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=60");
    expect(response.headers.get("X-Robots-Tag")).toBe(NO_INDEX);
    expect(await response.text()).toBe("body");
  });
});
