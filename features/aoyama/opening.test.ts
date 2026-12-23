import { afterEach, describe, expect, it, vi } from "vitest";

import {
  decideHeroMode,
  HERO_MODE_SCRIPT,
  OPENING_SEEN_STORAGE_KEY,
} from "@/features/aoyama/opening";

type Env = { reducedMotion?: boolean; seen?: boolean; storageThrows?: boolean };

/** ブラウザの代わりの matchMedia・sessionStorage を作る */
function createEnv({ reducedMotion = false, seen = false, storageThrows = false }: Env) {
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
  const matchMedia = () => ({ matches: reducedMotion });
  return { store, sessionStorage, matchMedia };
}

/** 直接開いたとき: ヒーローの直前のスクリプトを実行する */
function runScript(env: Env = {}) {
  const { store, sessionStorage, matchMedia } = createEnv(env);
  const dataset: Record<string, string> = {};
  const document = { documentElement: { dataset } };

  new Function("document", "matchMedia", "sessionStorage", HERO_MODE_SCRIPT)(
    document,
    matchMedia,
    sessionStorage,
  );
  return { mode: dataset.aoyamaHero, seenAfter: store.get(OPENING_SEEN_STORAGE_KEY) };
}

/** サイト内の移動で開いたとき: HeroStage が呼ぶ関数を実行する */
function runDecide(env: Env = {}) {
  const { store, sessionStorage, matchMedia } = createEnv(env);
  vi.stubGlobal("window", { matchMedia });
  vi.stubGlobal("sessionStorage", sessionStorage);
  return { mode: decideHeroMode(), seenAfter: store.get(OPENING_SEEN_STORAGE_KEY) };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

// 直接開いたときとサイト内の移動で開いたときで、演出の出し分けが同じになることを確かめる
describe.each([
  { name: "HERO_MODE_SCRIPT", run: runScript },
  { name: "decideHeroMode", run: runDecide },
])("$name", ({ run }) => {
  it("そのセッションで初めて開いたときは、オープニングから再生し、表示済みの印を残す", () => {
    expect(run()).toEqual({ mode: "opening", seenAfter: "1" });
  });

  it("2 回目以降は、オープニングを飛ばして校舎のアニメーションだけを再生する", () => {
    expect(run({ seen: true }).mode).toBe("kv");
  });

  it("視差効果を減らす設定のときは、何も付けない（完成形を表示する）", () => {
    expect(run({ reducedMotion: true }).mode).toBeUndefined();
  });

  it("sessionStorage が使えないときも、オープニングを再生する", () => {
    expect(run({ storageThrows: true }).mode).toBe("opening");
  });
});
