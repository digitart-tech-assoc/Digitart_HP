import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchLinkPreview,
  getLinkPreviews,
  isFetchableUrl,
  parseLinkPreview,
} from "@/features/news/linkPreview";

const PAGE_URL = "https://example.com/posts/1";

describe("parseLinkPreview", () => {
  it("OGP のタイトル・説明・画像を読み取り、文字参照を戻す", () => {
    const html = `<!doctype html><html><head>
      <title>title タグ</title>
      <meta property="og:title" content="Tom &amp; Jerry &#x2014; &#39;OGP&#39;">
      <meta content="説明
        です" property="og:description" />
      <meta property='og:image' content='https://cdn.example.com/a.png?x=1&amp;y=2'>
      <meta property="og:image" content="https://cdn.example.com/second.png">
    </head><body><meta property="og:title" content="body の中は読まない"></body></html>`;

    expect(parseLinkPreview(html, PAGE_URL)).toEqual({
      title: "Tom & Jerry — 'OGP'",
      description: "説明 です",
      image: "https://cdn.example.com/a.png?x=1&y=2",
    });
  });

  it("OGP がなければ Twitter Card・title タグ・description を使い、相対パスの画像を解決する", () => {
    const html = `<head><title> ページ名 </title>
      <meta name="description" content="普通の説明">
      <meta name="twitter:image" content="/img/card.png"></head>`;

    expect(parseLinkPreview(html, PAGE_URL)).toEqual({
      title: "ページ名",
      description: "普通の説明",
      image: "https://example.com/img/card.png",
    });
  });

  it("http の画像は使わず、画像なしにする", () => {
    const html = `<head><meta property="og:title" content="t"><meta property="og:image" content="http://example.com/a.png"></head>`;

    expect(parseLinkPreview(html, PAGE_URL)).toEqual({ title: "t" });
  });

  it("タイトルがなければ undefined を返す", () => {
    expect(
      parseLinkPreview("<head><meta property='og:title' content='  '></head>", PAGE_URL),
    ).toBeUndefined();
  });

  it("長いタイトルは切り詰める", () => {
    const preview = parseLinkPreview(`<head><title>${"あ".repeat(500)}</title></head>`, PAGE_URL);

    expect(preview?.title).toHaveLength(200);
    expect(preview?.title.endsWith("…")).toBe(true);
  });
});

function htmlResponse(body: BodyInit, contentType = "text/html; charset=utf-8", status = 200) {
  return new Response(body, { status, headers: { "content-type": contentType } });
}

describe("fetchLinkPreview", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("ページを取得して読み取る", async () => {
    const fetchMock = vi.fn(async () => htmlResponse("<head><title>取得したページ</title></head>"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchLinkPreview(PAGE_URL)).resolves.toEqual({ title: "取得したページ" });
    expect(fetchMock).toHaveBeenCalledWith(
      new URL(PAGE_URL),
      expect.objectContaining({ redirect: "manual" }),
    );
  });

  it("リダイレクトを追いかけ、移動先を基準に画像の URL を解決する", async () => {
    vi.stubGlobal("fetch", async (url: URL) =>
      url.pathname === "/old"
        ? new Response(null, {
            status: 301,
            headers: { location: "https://other.example.com/new" },
          })
        : htmlResponse('<head><title>t</title><meta property="og:image" content="/a.png"></head>'),
    );

    await expect(fetchLinkPreview("https://example.com/old")).resolves.toEqual({
      title: "t",
      image: "https://other.example.com/a.png",
    });
  });

  it("内部のアドレスには、リダイレクト先も含めて接続しない", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(null, { status: 302, headers: { location: "http://169.254.169.254/latest" } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchLinkPreview("http://localhost:3000/")).rejects.toThrow("取得できない URL");
    expect(fetchMock).not.toHaveBeenCalled();

    await expect(fetchLinkPreview(PAGE_URL)).rejects.toThrow("取得できない URL");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("</head> まで読んだら、残りは読まない", async () => {
    let pulled = 0;
    const encoder = new TextEncoder();
    const chunks = ["<html><head><title>t</title></he", "ad><body>", "残り"];
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          if (pulled < chunks.length) controller.enqueue(encoder.encode(chunks[pulled++]));
          else controller.close();
        },
        // 読まれた分だけ数えられるよう、先読みさせない
      },
      { highWaterMark: 0 },
    );
    vi.stubGlobal("fetch", async () => htmlResponse(body));

    await expect(fetchLinkPreview(PAGE_URL)).resolves.toEqual({ title: "t" });
    expect(pulled).toBeLessThan(chunks.length);
  });

  it("meta で指定された文字コード（Shift_JIS）で読む", async () => {
    // 「日本」の Shift_JIS
    const sjis = new Uint8Array([0x93, 0xfa, 0x96, 0x7b]);
    const before = new TextEncoder().encode('<head><meta charset="Shift_JIS"><title>');
    const after = new TextEncoder().encode("</title></head>");
    vi.stubGlobal("fetch", async () =>
      htmlResponse(new Uint8Array([...before, ...sjis, ...after]), "text/html"),
    );

    await expect(fetchLinkPreview(PAGE_URL)).resolves.toEqual({ title: "日本" });
  });

  it("エラーのレスポンスと HTML 以外は失敗にする", async () => {
    vi.stubGlobal("fetch", async () => htmlResponse("not found", "text/html", 404));
    await expect(fetchLinkPreview(PAGE_URL)).rejects.toThrow("HTTP 404");

    vi.stubGlobal("fetch", async () => htmlResponse("{}", "application/json"));
    await expect(fetchLinkPreview(PAGE_URL)).rejects.toThrow("HTML ではありません");
  });
});

describe("isFetchableUrl", () => {
  it.each([
    "https://example.com/",
    "http://example.com:8080/a",
    "https://203.0.113.1/",
    "https://172.32.0.1/",
  ])("公開されたサイトの URL は取得してよい: %s", (url) => {
    expect(isFetchableUrl(new URL(url))).toBe(true);
  });

  it.each([
    "ftp://example.com/",
    "https://user:pass@example.com/",
    "http://localhost/",
    "http://LOCALHOST./",
    "http://app.localhost/",
    "http://printer.local/",
    "http://127.0.0.1/",
    "http://10.0.0.1/",
    "http://172.16.0.1/",
    "http://192.168.1.1/",
    "http://169.254.169.254/",
    "http://100.64.0.1/",
    "http://0.0.0.0/",
    "http://[::1]/",
    // 10 進数や 16 進数で書いた IPv4 も URL が 127.0.0.1 に直すので拒否できる
    "http://2130706433/",
    "http://0x7f.1/",
  ])("内部のアドレスは取得しない: %s", (url) => {
    expect(isFetchableUrl(new URL(url))).toBe(false);
  });
});

describe("getLinkPreviews", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("取得できた URL だけを返し、失敗した URL は警告を出して除く", async () => {
    vi.stubGlobal("fetch", async (url: URL) =>
      url.pathname === "/ok"
        ? htmlResponse("<head><title>OK</title></head>")
        : htmlResponse("", "text/html", 500),
    );
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const previews = await getLinkPreviews("https://example.com/ok\n\nhttps://example.com/ng");

    expect(previews).toEqual({ "https://example.com/ok": { title: "OK" } });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("https://example.com/ng"));
  });
});
