import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fileExistsOnBaseBranch } from "@/features/news/editor/github";

describe("GitHub API の呼び出し", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv("GITHUB_TOKEN", "test-token");
    vi.stubEnv("GITHUB_OWNER", "owner");
    vi.stubEnv("GITHUB_REPO", "repo");
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  // Cloudflare Workers の fetch は User-Agent を付けず、GitHub API は付いていないリクエストを 403 で拒否するため
  it("User-Agent を付けてリクエストする", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));

    await fileExistsOnBaseBranch("content/news/2026-12-01-hello.md");

    const headers = new Headers(fetchMock.mock.calls[0][1]?.headers);
    expect(headers.get("User-Agent")).toBeTruthy();
    expect(headers.get("Authorization")).toBe("Bearer test-token");
  });

  it("ファイルがなければ false を返す", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));

    await expect(fileExistsOnBaseBranch("content/news/2026-12-01-hello.md")).resolves.toBe(false);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://api.github.com/repos/owner/repo/contents/content/news/2026-12-01-hello.md?ref=main",
    );
  });
});
