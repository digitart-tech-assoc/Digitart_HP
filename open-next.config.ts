// OpenNext（@opennextjs/cloudflare）の設定。Cloudflare Pages から Workers へ移るまでは、ビルドにもデプロイにも使われない
// （移行の計画は #151、PR の分け方は #245）
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  // ISR（revalidate）を使っていないので、ビルド時に作ったページを Static Assets から読むだけの読み取り専用のキャッシュで足りる
  // （KV や R2 を用意しなくてよい）
  incrementalCache: staticAssetsIncrementalCache,
  // キャッシュ済みのページを、Next.js のサーバーを起動する前に返して CPU 時間を減らす（PPR は使っていない）
  enableCacheInterception: true,
});
