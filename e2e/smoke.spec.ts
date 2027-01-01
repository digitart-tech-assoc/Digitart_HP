import { expect, test } from "@playwright/test";

/** 主要なページが表示でき、ページの見出し（h1）があることを確認する */
const PAGES = [
  { path: "/", h1: /青山学院大学（青学）\s*公認の技術系サークル/ },
  { path: "/about", h1: /.+/ },
  { path: "/news", h1: "お知らせ" },
  { path: "/join", h1: "Join Us" },
  { path: "/bylaws", h1: /規約/ },
  // 見出しはキャッチコピーで、文言を変えることが多いため、空でないことだけを確かめる
  { path: "/about/works", h1: /.+/ },
  { path: "/aoyama-initiative", h1: /好きなことを/ },
];

for (const { path, h1 } of PAGES) {
  test(`${path} が表示され、h1 がある`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(h1);
    expect(errors).toEqual([]);
  });
}

test("記事一覧から記事ページを開ける", async ({ page }) => {
  await page.goto("/news");
  const firstArticle = page.locator('a[href^="/news/"]').first();
  const href = await firstArticle.getAttribute("href");
  await firstArticle.click();

  await expect(page).toHaveURL(href!);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).not.toBeEmpty();
});

// 本文を「# 見出し」から書いている記事。本文の # が h1 のまま出ると、記事タイトルと合わせて h1 が 2 つになる
test("本文に # の見出しがある記事でも、h1 は記事タイトルの 1 つだけ", async ({ page }) => {
  await page.goto("/news/2026-02-28-welcome");

  // 本文の # が h2 として出力されることは MarkdownRenderer.test.tsx で確かめているので、
  // ここでは記事の見出しの文字に依存しないよう、h1 の数だけを確かめる
  await expect(page.locator("h1")).toHaveCount(1);
});

test("ログインしていない状態で管理画面を開くと、ログインページに移動する", async ({ page }) => {
  await page.goto("/admin/news/new");
  await expect(page).toHaveURL(/\/admin\/news\/login$/);
});

test("ナビゲーションのドロワーを開閉できる", async ({ page }) => {
  await page.goto("/news");
  await page.getByRole("button", { name: "メニューを開く" }).click();

  const drawer = page.getByRole("dialog", { name: "ナビゲーションメニュー" });
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(page.getByRole("button", { name: "メニューを開く" })).toBeFocused();
});

/*
 * 記事一覧の <Link> は記事ページを、ヘッダーのロゴは / を先読みする。
 * 先読みした RSC ペイロードに画像のプリロードが入っていると、開いていないページの画像まで読み込まれる
 */
test("記事一覧を開いても、記事の画像とヒーローの画像を読み込まない", async ({ page }) => {
  const otherPageImages = /\/images\/(articles|heros)\//;
  const requested: string[] = [];
  page.on("request", (request) => {
    if (otherPageImages.test(request.url())) requested.push(request.url());
  });

  await page.goto("/news");
  // 表示範囲にあるリンクの先読みが終わるまで待つ
  await page.waitForLoadState("networkidle");

  const preloads = await page
    .locator('link[rel="preload"][as="image"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
  expect(preloads.filter((href) => otherPageImages.test(href))).toEqual([]);
  expect(requested).toEqual([]);
});

/*
 * 青山強化宣言のヒーローのイラストは、PC 用とスマホ用を分けている。
 * 両方を読み込むと、分けた意味がなくなる
 */
for (const { name, width, file } of [
  { name: "PC 幅", width: 1440, file: "campus-wide.svg" },
  { name: "スマホ幅", width: 390, file: "campus.svg" },
]) {
  test(`青山強化宣言のイラストは、${name}では ${file} だけを 1 回読み込む`, async ({ page }) => {
    const requested: string[] = [];
    page.on("request", (request) => {
      const match = /\/images\/aoyama-initiative\/(campus[^?]*)/.exec(request.url());
      if (match) requested.push(match[1]);
    });

    await page.setViewportSize({ width, height: 900 });
    await page.goto("/aoyama-initiative");
    await expect(page.locator(".aoyama-kv .campus-building").first()).toBeAttached();
    await page.waitForLoadState("networkidle");
    expect(requested).toEqual([file]);
  });
}

test("サイト内の移動で青山強化宣言を開いても、オープニングと「もう一度再生」が出る", async ({
  page,
}) => {
  await page.goto("/aoyama-initiative");
  await page.locator('#join a[href="/join"]').click();
  await expect(page).toHaveURL(/\/join$/);
  // ナビゲーションにこのページへのリンクがないので、表示済みの印を消してから戻り、初めて移動してきた状態を作る
  await page.evaluate(() => sessionStorage.clear());
  await page.goBack();

  const hero = page.locator(".aoyama-hero");
  await expect(hero).toHaveAttribute("data-stage", "1");
  await expect(page.getByRole("button", { name: "スキップ" })).toBeVisible();
  await expect(hero).toHaveAttribute("data-stage", "3", { timeout: 10_000 });
  await expect(page.getByRole("button", { name: "もう一度再生" })).toBeVisible();
});
