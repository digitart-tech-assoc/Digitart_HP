/** 記事の Markdown の先頭（frontmatter）に書く項目と、ファイル名の一部 */
export type ArticleFields = {
  title: string;
  author: string;
  /** 公開日（YYYY-MM-DD）。ファイル名の先頭にも使う */
  date: string;
  /** ファイル名の日付より後ろの部分（半角英小文字・数字・ハイフン） */
  slug: string;
  category: string;
  excerpt: string;
};

/** エディタに挿入したが、まだリポジトリに追加していない画像 */
export type PendingImage = {
  /** リポジトリ上の保存先（public/images/articles/... の形式） */
  path: string;
  /** data URL の接頭辞を除いた base64 文字列 */
  content: string;
};

/** エディタで扱う画像。プレビューの表示に使う MIME タイプを持つ（サーバーには送るが使わない） */
export type EditorImage = PendingImage & {
  mimeType: string;
};

/** 記事投稿（プルリクエスト作成）の結果 */
export type PublishState = {
  error: string | null;
  success: boolean;
  prUrl: string | null;
};

/**
 * 記事エディタのプレビューで、1 回に OGP を取得する URL の数の上限。
 * Workers の Free プランは 1 リクエストで外部に送れるリクエストが 50 までで、リダイレクトも 1 回と数えるため、少なめにする
 */
export const MAX_LINK_PREVIEW_URLS = 10;
