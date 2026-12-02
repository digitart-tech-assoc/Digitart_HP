// ブランチのプレビュー用の Worker（wrangler.toml の [env.preview]）の入口。
// Basic 認証を確かめてから、静的ファイル（Static Assets）か、OpenNext でビルドしたブランチの Worker に渡す。
//
// このファイルは main の内容がデプロイに使われる（.github/workflows/preview-deploy.yml が main のチェックアウトから持ち込む）。
// 認証をブランチのコード（.open-next/worker.js）の外に置くことで、ブランチで認証を外したり弱めたりできないようにする。
// ただし PREVIEW_PASSWORD は同じ Worker の env にあるので、ブランチのコードからは読める（得られるのはプレビューを見る権限だけ）。
//
// [env.preview.assets] で run_worker_first = true にしているので、静的ファイルへのリクエストもまずここに来る
// （そうしないと、画像やビルド時に作ったページのキャッシュ（/cdn-cgi/_next_cache/...）が認証なしで返ってしまう）。
//
// OpenNext が自分自身を呼ぶ WORKER_SELF_REFERENCE の呼び出しもここを通り、Authorization がないので 401 になる。
// OpenNext がこれを使うのは ISR の再検証だけで、このサイトは ISR を使っていないので今は問題ない。ISR を入れるときは見直す
import app from "preview-app";

import {
  isAuthorized,
  notConfiguredResponse,
  unauthorizedResponse,
  withPreviewHeaders,
} from "./basicAuth";

type PreviewEnv = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  PREVIEW_PASSWORD?: string;
};

const worker = {
  async fetch(request: Request, env: PreviewEnv, ctx: unknown): Promise<Response> {
    if (!env.PREVIEW_PASSWORD) {
      return notConfiguredResponse();
    }
    if (!(await isAuthorized(request.headers.get("Authorization"), env.PREVIEW_PASSWORD))) {
      return unauthorizedResponse();
    }

    // run_worker_first を使わないときと同じく、ファイルがあれば Static Assets から返し（public/_headers も効く）、
    // なければ Next.js（ブランチの Worker）に渡す。Static Assets はファイルの取得だけなので GET・HEAD に限る
    if (request.method === "GET" || request.method === "HEAD") {
      const asset = await env.ASSETS.fetch(request);
      if (asset.status !== 404) {
        return withPreviewHeaders(asset);
      }
    }
    return withPreviewHeaders(await app.fetch(request, env, ctx));
  },
};

export default worker;
