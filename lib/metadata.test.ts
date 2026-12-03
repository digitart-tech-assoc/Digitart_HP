import { describe, expect, it } from "vitest";

import { SITE_URL } from "@/lib/constants";
import { getCustomMetadata, toAbsoluteUrl } from "@/lib/metadata";

describe("toAbsoluteUrl", () => {
  it("http(s) の URL はそのまま返す", () => {
    expect(toAbsoluteUrl("https://example.com/a.png")).toBe("https://example.com/a.png");
    expect(toAbsoluteUrl("http://example.com/a.png")).toBe("http://example.com/a.png");
  });

  it("/ で始まるパスは SITE_URL を付けて絶対 URL にする", () => {
    expect(toAbsoluteUrl("/images/a.png")).toBe(`${SITE_URL}/images/a.png`);
  });

  it("/ のないパスも、間に / を補って絶対 URL にする", () => {
    expect(toAbsoluteUrl("images/a.png")).toBe(`${SITE_URL}/images/a.png`);
  });
});

describe("getCustomMetadata", () => {
  it("path から canonical と og:url を SITE_URL + path にする", () => {
    const metadata = getCustomMetadata({ title: "About", path: "/about" });
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/about`);
    expect(metadata.openGraph?.url).toBe(`${SITE_URL}/about`);
  });

  it("トップページの canonical は末尾にスラッシュが付き、サイトマップの表記と一致する", () => {
    const metadata = getCustomMetadata({ path: "/" });
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/`);
    expect(metadata.openGraph?.url).toBe(`${SITE_URL}/`);
  });
});
