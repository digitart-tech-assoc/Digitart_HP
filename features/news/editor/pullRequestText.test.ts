import { describe, expect, it } from "vitest";

import {
  buildPullRequestText,
  neutralizeGitHubReferences,
} from "@/features/news/editor/pullRequestText";

describe("neutralizeGitHubReferences", () => {
  it("Issue の参照とメンションに使う # と @ を全角にする", () => {
    expect(neutralizeGitHubReferences("Closes #76 owner/repo#1 @someone @org/team")).toBe(
      "Closes ＃76 owner/repo＃1 ＠someone ＠org/team",
    );
  });

  it("# と @ がなければそのまま返す", () => {
    expect(neutralizeGitHubReferences("新歓イベントのお知らせ")).toBe("新歓イベントのお知らせ");
  });
});

describe("buildPullRequestText", () => {
  it("タイトルを埋め込んだ PR のタイトルと本文を返す", () => {
    const { title, body } = buildPullRequestText({ title: "新歓のお知らせ" });
    expect(title).toBe("add: 記事「新歓のお知らせ」を追加");
    expect(body).toContain("記事「新歓のお知らせ」の追加リクエスト");
  });

  it("タイトルの # と @ は、PR のタイトル（コミットメッセージ）にも本文にも参照として残さない", () => {
    const { title, body } = buildPullRequestText({ title: "Closes #76 @someone" });
    for (const text of [title, body]) {
      expect(text).not.toMatch(/[#@]/);
      expect(text).toContain("Closes ＃76 ＠someone");
    }
  });
});
