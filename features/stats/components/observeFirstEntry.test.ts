import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { observeFirstEntry } from "@/features/stats/components/observeFirstEntry";

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

let callback: Callback | undefined;
let options: IntersectionObserverInit | undefined;
const disconnect = vi.fn();

function stubBrowser({ reducedMotion = false } = {}) {
  vi.stubGlobal("window", {
    innerHeight: 800,
    matchMedia: () => ({ matches: reducedMotion }),
  });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: Callback, opts: IntersectionObserverInit) {
        callback = cb;
        options = opts;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
}

const nodeAt = (top: number) => ({ getBoundingClientRect: () => ({ top }) }) as Element;

beforeEach(() => {
  callback = undefined;
  options = undefined;
  disconnect.mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("observeFirstEntry", () => {
  it("画面の下 1/4 より下にある要素は、準備してから見えたときに 1 回だけ onEnter を呼ぶ", () => {
    stubBrowser();
    const onPending = vi.fn();
    const onEnter = vi.fn();
    observeFirstEntry(nodeAt(700), { onPending, onEnter });

    expect(onPending).toHaveBeenCalledOnce();
    // 上方向に広げているので、一気に通り過ぎて画面の上に出た要素も交差していると判定される
    expect(options?.rootMargin).toBe("100000px 0px -25% 0px");

    callback?.([{ isIntersecting: false, boundingClientRect: { bottom: 900 } as DOMRectReadOnly }]);
    expect(onEnter).not.toHaveBeenCalled();

    callback?.([{ isIntersecting: true, boundingClientRect: { bottom: 500 } as DOMRectReadOnly }]);
    expect(onEnter).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalled();
  });

  it("読み込んだ時点で見えている要素は、何もしない", () => {
    stubBrowser();
    const onPending = vi.fn();
    const onEnter = vi.fn();
    observeFirstEntry(nodeAt(500), { onPending, onEnter });

    expect(onPending).not.toHaveBeenCalled();
    expect(callback).toBeUndefined();
  });

  it("視差効果を減らす設定のときは、何もしない", () => {
    stubBrowser({ reducedMotion: true });
    const onPending = vi.fn();
    observeFirstEntry(nodeAt(2000), { onPending, onEnter: vi.fn() });

    expect(onPending).not.toHaveBeenCalled();
    expect(callback).toBeUndefined();
  });
});
