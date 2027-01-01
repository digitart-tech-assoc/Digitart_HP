"use client";

import { useSyncExternalStore } from "react";

import { ButtonLink, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { JOIN_FORM_URL, joinFormUrl, parseJoinQuery } from "@/lib/joinQuery";

// ページを開いている間に URL のクエリは変わらないので、変化は通知しない
const subscribe = () => () => {};

/**
 * 仮入会フォームへのリンク。このページの `?s=`（流入元）・`?d=`（所属）を、仮入会フォームへ引き継ぐ。
 * ページは静的に生成されるため、サーバーで描画したとき（とハイドレーションのとき）はクエリなしにし、
 * そのあとブラウザで URL を読んで付け直す
 */
function useJoinFormUrl(): string {
  return useSyncExternalStore(
    subscribe,
    () => joinFormUrl(parseJoinQuery(window.location.search)),
    () => JOIN_FORM_URL,
  );
}

type JoinFormButtonProps = {
  variant: ButtonVariant;
  size: ButtonSize;
  className?: string;
  children: React.ReactNode;
};

/** 仮入会フォームを開くボタン */
export function JoinFormButton({ children, ...rest }: JoinFormButtonProps) {
  return (
    <ButtonLink href={useJoinFormUrl()} {...rest}>
      {children}
    </ButtonLink>
  );
}

/** 本文中の、仮入会フォームへの文字のリンク */
export function JoinFormTextLink({ children }: { children: React.ReactNode }) {
  return (
    <a
      href={useJoinFormUrl()}
      target="_blank"
      rel="noreferrer"
      className="border-b-2 border-brand/30 font-bold text-brand transition-colors hover:border-brand hover:text-brand-logo"
    >
      {children}
    </a>
  );
}
