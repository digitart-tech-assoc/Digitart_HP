import type { ArticleFields } from "@/features/news/editor/types";

/**
 * GitHub は PR の本文とコミットメッセージの `#12`・`owner/repo#12` を Issue への参照、`@name` をメンションとして扱う。
 * `Closes #12` があればマージ時にその Issue を閉じ、`@name` には投稿用トークンの持ち主の名義で通知が届く。
 * 記事のタイトルは投稿者が自由に書けるため、`#`・`@` を全角に置き換えて参照にならないようにする
 * （記事ファイルのタイトルはそのまま）。
 */
export function neutralizeGitHubReferences(text: string): string {
  return text.replaceAll("#", "＃").replaceAll("@", "＠");
}

/** 管理画面からの投稿で作る PR のタイトルと本文。タイトルはコミットメッセージにも使う */
export function buildPullRequestText(fields: Pick<ArticleFields, "title">): {
  title: string;
  body: string;
} {
  const title = neutralizeGitHubReferences(fields.title);
  return {
    title: `add: 記事「${title}」を追加`,
    body: `/admin/news/new より、記事「${title}」の追加リクエストが作成されました。\n\n内容を確認し、問題なければマージしてください。`,
  };
}
