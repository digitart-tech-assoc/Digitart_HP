"use server";

import { cookies } from "next/headers";
import { z } from "zod";

import type { LinkPreview } from "@/components/markdown/linkPreview";
import { buildArticleMarkdown } from "@/features/news/editor/articleFile";
import {
  createPullRequestWithFiles,
  fileExistsOnBaseBranch,
  GitHubApiError,
  GitHubConfigError,
  type RepositoryFile,
} from "@/features/news/editor/github";
import { parsePublishInput } from "@/features/news/editor/publishInput";
import { buildPullRequestText } from "@/features/news/editor/pullRequestText";
import { MAX_LINK_PREVIEW_URLS, type PublishState } from "@/features/news/editor/types";
import { fetchLinkPreview } from "@/features/news/linkPreview";
import { ADMIN_SESSION_COOKIE, isAdminSession } from "@/lib/adminSession";
import { ARTICLES_DIR } from "@/lib/contentPaths";

/** フォームの値を文字列として取り出す（未入力なら空文字） */
function getString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** 記事と画像をコミットしたプルリクエストを作成する */
export async function publishArticleAction(
  _prevState: PublishState,
  formData: FormData,
): Promise<PublishState> {
  const cookieStore = await cookies();
  if (!(await isAdminSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value))) {
    return { error: "認証されていません。", success: false, prUrl: null };
  }

  const input = parsePublishInput({
    fields: {
      title: getString(formData, "title"),
      author: getString(formData, "author"),
      date: getString(formData, "date"),
      slug: getString(formData, "slug"),
      category: getString(formData, "category"),
      excerpt: getString(formData, "excerpt"),
    },
    content: getString(formData, "content"),
    imagesJson: getString(formData, "images"),
  });
  if (!input.ok) {
    return { error: input.error, success: false, prUrl: null };
  }

  const { fields, content, images } = input.value;

  try {
    const articlePath = `${ARTICLES_DIR}/${fields.date}-${fields.slug}.md`;
    // 同じパスの記事があると、PR で既存の記事が置き換わってしまうため、ブランチを作る前に止める
    if (await fileExistsOnBaseBranch(articlePath)) {
      return {
        error:
          "同じ公開日・ファイル名の記事がすでにあります。ファイル名（slug）を変えてから送信してください。",
        success: false,
        prUrl: null,
      };
    }

    // 画像も同じ理由で確認する。ファイル名はブラウザ側で重ならないように付けているが、
    // フォームの値は書き換えられるため、既存記事の画像と同じパスを送れば差し替える PR を作れてしまう
    const imageExists = await Promise.all(images.map((img) => fileExistsOnBaseBranch(img.path)));
    const existingImage = images.find((_, index) => imageExists[index]);
    if (existingImage) {
      return {
        error: `画像「${existingImage.path.split("/").pop()}」と同じ名前の画像がすでにあります。本文からその画像を削除し、挿入し直してから送信してください。`,
        success: false,
        prUrl: null,
      };
    }

    const files: RepositoryFile[] = [
      {
        path: articlePath,
        content: buildArticleMarkdown(fields, content),
        encoding: "utf-8",
      },
      ...images.map((img) => ({
        path: img.path,
        content: img.content,
        encoding: "base64" as const,
      })),
    ];

    const prUrl = await createPullRequestWithFiles({
      files,
      branchName: `digitart/article-${fields.date}-${Date.now()}`,
      ...buildPullRequestText(fields),
    });

    return { error: null, success: true, prUrl };
  } catch (error) {
    // GitHub API のレスポンス本文や設定の不足などの詳細はログにだけ出し、画面には利用者向けのメッセージを返す
    if (error instanceof GitHubApiError) {
      console.error(`Failed to publish article: ${error.message} (${error.status})`, error.details);
      return {
        error: `${error.message}。時間をおいてもう一度送信してください。解決しない場合は幹部に連絡してください。`,
        success: false,
        prUrl: null,
      };
    }
    console.error("Failed to publish article:", error);
    if (error instanceof GitHubConfigError) {
      return {
        error:
          "記事の送信に失敗しました。幹部に連絡してください（サーバーの設定に問題がある可能性があります）。",
        success: false,
        prUrl: null,
      };
    }
    // GitHub への通信の失敗など。送り直せば成功することが多い
    return {
      error:
        "記事の送信に失敗しました。時間をおいてもう一度送信してください。解決しない場合は幹部に連絡してください。",
      success: false,
      prUrl: null,
    };
  }
}

const linkPreviewUrlsSchema = z
  .array(z.url({ protocol: /^https?$/ }).max(2048))
  .max(MAX_LINK_PREVIEW_URLS);

/**
 * 記事エディタのプレビューでリンクカードを表示するため、URL ごとのリンク先の情報（OGP）を取得する。
 * ブラウザからは CORS で他のサイトの HTML を読めないので、サーバーで取得する。
 * 取得できなかった URL は null にする（プレビューでは文字のリンクのまま表示される）。
 */
export async function fetchLinkPreviewsAction(
  urls: string[],
): Promise<Record<string, LinkPreview | null>> {
  // 任意の URL を取りに行かせられるため、ログインしていなければ何もしない
  const cookieStore = await cookies();
  if (!(await isAdminSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value))) {
    return {};
  }
  const parsed = linkPreviewUrlsSchema.safeParse(urls);
  if (!parsed.success) return {};

  const results = await Promise.allSettled(parsed.data.map((url) => fetchLinkPreview(url)));
  return Object.fromEntries(
    parsed.data.map((url, index) => {
      const result = results[index];
      return [url, result.status === "fulfilled" ? result.value : null];
    }),
  );
}
