"use client";

import { useEffect, useRef, useState } from "react";

import {
  extractStandaloneUrls,
  type LinkPreview,
  type LinkPreviews,
} from "@/components/markdown/linkPreview";
import { fetchLinkPreviewsAction } from "@/features/news/editor/actions";
import { MAX_LINK_PREVIEW_URLS } from "@/features/news/editor/types";

/** 入力が止まってから取得するまでの時間。URL を打っている途中の文字列で取りに行かないよう、少し待つ */
const DEBOUNCE_MS = 800;

/**
 * 記事エディタのプレビュー用に、本文の URL だけの段落のリンク先の情報（OGP）を取得する。
 * 一度取りに行った URL は、取得に失敗したものも含めて取り直さない（同じ URL で何度もサーバーに問い合わせないため）。
 */
export function useLinkPreviews(content: string): LinkPreviews {
  const [previews, setPreviews] = useState<Record<string, LinkPreview>>({});
  const requested = useRef(new Set<string>());
  // 取得が終わるたびに増やして、上限を超えて残った URL の取得を続けるためのきっかけにする
  const [round, setRound] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const urls = extractStandaloneUrls(content)
        .filter((url) => !requested.current.has(url))
        .slice(0, MAX_LINK_PREVIEW_URLS);
      if (urls.length === 0) return;
      for (const url of urls) requested.current.add(url);

      fetchLinkPreviewsAction(urls)
        .then((result) => {
          const found = Object.entries(result).filter(
            (entry): entry is [string, LinkPreview] => entry[1] !== null,
          );
          if (found.length > 0) setPreviews((prev) => ({ ...prev, ...Object.fromEntries(found) }));
          // 1 回に取得できる数を超えた URL があれば、本文を編集しなくても続けて取得する（下書きを復元したときなど）
          setRound((value) => value + 1);
        })
        .catch(() => {
          // 通信の失敗は一時的なことが多いので、次に本文を編集したときに取り直せるようにする。
          // 失敗が続くときに問い合わせを繰り返さないよう、ここでは round を増やさない
          for (const url of urls) requested.current.delete(url);
        });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [content, round]);

  return previews;
}
