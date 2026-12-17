import { z } from "zod";

/**
 * 入会案内のページ（/join）に付いたクエリを、仮入会フォーム（AuthWebApp）へ引き継ぐための値と関数。
 * - `s`: 流入元のコード。AuthWebApp は `/join`・`/join/form` に `?s=` を付けて来たときに記録する。
 *   コードの形式と対応表は AuthWebApp の docs/analytics/src.md で管理している
 * - `d`: 所属（JOIN_DEPARTMENTS）
 * どちらも、URL を見ても何を計測しているか分かりにくいよう、短い名前と数字にしている。
 */

/** 仮入会フォーム（AuthWebApp） */
export const JOIN_FORM_URL = "https://auth.digitart.jp/join/form";

/**
 * 所属の値。同じ値の意味は変えない（記録した過去の値が読めなくなるため）
 * - `01`: 青山の理系（統計データサイエンス学環）
 * - `00`: 青山の文系
 * - `1`: その他（相模原）
 */
export const JOIN_DEPARTMENTS = {
  aoyamaScience: "01",
  aoyamaHumanities: "00",
  other: "1",
} as const;

export type JoinDepartment = (typeof JOIN_DEPARTMENTS)[keyof typeof JOIN_DEPARTMENTS];

/**
 * 引き継ぐクエリと、受け付ける形。URL は誰でも書き換えられるため、形に合わない値は渡さない。
 * `s` は AuthWebApp が記録する形（英小文字・数字・`_`、64 文字まで）にそろえる
 */
const FORWARDED_PARAMS = {
  s: z.string().regex(/^[a-z0-9_]{1,64}$/),
  d: z.enum(Object.values(JOIN_DEPARTMENTS)),
} as const;

/** URL のクエリから、仮入会フォームへ引き継ぐ値（形の合うものだけ）を取り出す */
export function parseJoinQuery(search: string): URLSearchParams {
  const from = new URLSearchParams(search);
  const forwarded = new URLSearchParams();
  for (const [name, schema] of Object.entries(FORWARDED_PARAMS)) {
    const result = schema.safeParse(from.get(name));
    if (result.success) forwarded.set(name, result.data);
  }
  return forwarded;
}

/** このサイトの入会案内のページ（/join）へのリンク。所属があれば `?d=` に付ける */
export function joinPageHref(department?: JoinDepartment): string {
  return department ? `/join?${new URLSearchParams({ d: department }).toString()}` : "/join";
}

/** 仮入会フォームへのリンク。引き継ぐ値があればクエリに付ける */
export function joinFormUrl(query: URLSearchParams): string {
  const search = query.toString();
  return search ? `${JOIN_FORM_URL}?${search}` : JOIN_FORM_URL;
}
