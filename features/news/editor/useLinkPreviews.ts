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
        })
        .catch(() => {
          // 通信の失敗は一時的なことが多いので、次に本文を編集したときに取り直せるようにする
          for (const url of urls) requested.current.delete(url);
        });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [content]);

  return previews;
}
