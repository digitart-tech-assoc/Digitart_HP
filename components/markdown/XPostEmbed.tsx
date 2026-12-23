"use client";

import { useEffect, useRef } from "react";

type XWidgets = {
  widgets: {
    load: (element?: HTMLElement) => void;
  };
};

declare global {
  interface Window {
    twttr?: XWidgets;
  }
}

let xWidgetsPromise: Promise<XWidgets> | undefined;

function loadXWidgets(): Promise<XWidgets> {
  if (window.twttr) return Promise.resolve(window.twttr);
  if (xWidgetsPromise) return xWidgetsPromise;

  xWidgetsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://platform.twitter.com/widgets.js";
    script.async = true;
    script.onload = () => {
      if (window.twttr) {
        resolve(window.twttr);
      } else {
        xWidgetsPromise = undefined;
        reject(new Error("X の埋め込みウィジェットを初期化できませんでした"));
      }
    };
    script.onerror = () => {
      xWidgetsPromise = undefined;
      script.remove();
      reject(new Error("X の埋め込みウィジェットを読み込めませんでした"));
    };
    document.head.appendChild(script);
  });

  return xWidgetsPromise;
}

type XPostEmbedProps = {
  url: string;
  /**
   * ウィジェットを読み込めないときに表示する、投稿へのリンクのクラス。
   * このリンクは MarkdownRenderer の a を通らず、Tailwind の preflight で色と下線が消えるため、本文のリンクと同じクラスを渡す
   */
  linkClass: string;
};

export function XPostEmbed({ url, linkClass }: XPostEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    void loadXWidgets()
      .then((widgets) => {
        if (active && containerRef.current) widgets.widgets.load(containerRef.current);
      })
      .catch((error: unknown) => {
        console.error("X の投稿を埋め込めませんでした", error);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div ref={containerRef} className="my-6 flex w-full justify-center">
      {/* 記事を開くだけで X への通信が発生するため、閲覧情報を X のパーソナライズに使わないよう求める */}
      <blockquote className="twitter-tweet" data-dnt="true">
        <a href={url} className={linkClass} target="_blank" rel="noopener noreferrer">
          X で投稿を表示
        </a>
      </blockquote>
    </div>
  );
}
