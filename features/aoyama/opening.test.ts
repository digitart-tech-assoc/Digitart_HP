import { describe, expect, it } from "vitest";

import { HERO_MODE_SCRIPT, OPENING_SEEN_STORAGE_KEY } from "@/features/aoyama/opening";

type Env = { reducedMotion?: boolean; seen?: boolean; storageThrows?: boolean };

/** ブラウザの代わりの document・matchMedia・sessionStorage を渡して、スクリプトを実行する */
function runScript({ reducedMotion = false, seen = false, storageThrows = false }: Env = {}) {
  const dataset: Record<string, string> = {};
  const store = new Map<string, string>(seen ? [[OPENING_SEEN_STORAGE_KEY, "1"]] : []);
  const sessionStorage = {
    getItem: (key: string) => {
      if (storageThrows) throw new Error("SecurityError");
      return store.get(key) ?? null;
    },
    setItem: (key: string, value: string) => {
      if (storageThrows) throw new Error("SecurityError");
      store.set(key, value);
    },
  };
  const document = { documentElement: { dataset } };
  const matchMedia = () => ({ matches: reducedMotion });

  new Function("document", "matchMedia", "sessionStorage", HERO_MODE_SCRIPT)(
    document,
    matchMedia,
    sessionStorage,
  );
  return { mode: dataset.aoyamaHero, seenAfter: store.get(OPENING_SEEN_STORAGE_KEY) };
}

describe("HERO_MODE_SCRIPT", () => {
  it("そのセッションで初めて開いたときは、オープニングから再生し、表示済みの印を残す", () => {
    expect(runScript()).toEqual({ mode: "opening", seenAfter: "1" });
  });

  it("2 回目以降は、オープニングを飛ばして校舎のアニメーションだけを再生する", () => {
    expect(runScript({ seen: true }).mode).toBe("kv");
  });

  it("視差効果を減らす設定のときは、何も付けない（完成形を表示する）", () => {
    expect(runScript({ reducedMotion: true }).mode).toBeUndefined();
  });

  it("sessionStorage が使えないときも、オープニングを再生する", () => {
    expect(runScript({ storageThrows: true }).mode).toBe("opening");
  });
});
