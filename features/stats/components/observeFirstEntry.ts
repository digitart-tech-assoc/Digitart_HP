/**
 * 要素の上端が、画面の上からこの割合の位置（＝下から 1/4）より上に来たら「見えた」とみなす。
 * 画面の最下部に少し入っただけで動かしても、目に入らないうちに終わってしまうため
 */
const TRIGGER_RATIO = 0.75;

/** 画面より上にある要素も「見えた」とみなすため、判定する範囲を上へ広げる量（ページの長さより十分大きい値） */
const ABOVE_VIEWPORT = 100000;

type Handlers = {
  /** まだ見えていない要素を、アニメーション前の状態にするときに呼ぶ */
  onPending: () => void;
  /** 要素が初めて見えたときに 1 回だけ呼ぶ */
  onEnter: () => void;
};

/**
 * 要素が初めて画面に十分入ったときに 1 回だけ onEnter を呼ぶ。返り値は監視をやめる関数。
 * - 読み込んだ時点ですでに見えている（または通り過ぎている）要素と、視差効果を減らす設定のときは何もしない
 *   （初期 HTML の完成した表示のままにする。表示中の要素が一度消えてから動き出すのを避けるため）
 * - ページ内リンクなどで要素を一気に通り過ぎたときも onEnter を呼び、アニメーション前の状態に取り残さない。
 *   画面の下から上へ交差せずに移ると IntersectionObserver は通知しないため、判定する範囲を画面の上方向へ大きく広げている
 */
export function observeFirstEntry(node: Element, { onPending, onEnter }: Handlers): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  if (node.getBoundingClientRect().top < window.innerHeight * TRIGGER_RATIO) return () => {};

  onPending();
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        onEnter();
      }
    },
    { rootMargin: `${ABOVE_VIEWPORT}px 0px -${(1 - TRIGGER_RATIO) * 100}% 0px` },
  );
  observer.observe(node);
  return () => observer.disconnect();
}
