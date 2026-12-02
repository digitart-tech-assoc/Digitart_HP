// OpenNext でビルドしたブランチの Worker（.open-next/worker.js）。
// ビルドの前（CI の型チェックなど）にはファイルがないので、wrangler.toml の alias で "preview-app" という名前に付け替え、型はここで宣言する
declare module "preview-app" {
  const app: {
    fetch(request: Request, env: unknown, ctx: unknown): Promise<Response>;
  };
  export default app;
}
