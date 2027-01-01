import { describe, expect, it } from "vitest";

import { JOIN_FORM_URL, joinFormUrl, joinPageHref, parseJoinQuery } from "@/lib/joinQuery";

function forwarded(search: string): string {
  return parseJoinQuery(search).toString();
}

describe("parseJoinQuery", () => {
  it("s（流入元）と d（所属）を取り出し、ほかのクエリは捨てる", () => {
    expect(forwarded("?s=131&d=01&from=x")).toBe("s=131&d=01");
    expect(forwarded("?d=00")).toBe("d=00");
    expect(forwarded("?d=1")).toBe("d=1");
  });

  it("ない・空のときは何も引き継がない", () => {
    expect(forwarded("")).toBe("");
    expect(forwarded("?s=&d=")).toBe("");
  });

  it("s は AuthWebApp が記録する形（英小文字・数字・_、64 文字まで）のときだけ引き継ぐ", () => {
    expect(forwarded("?s=ABC")).toBe("");
    expect(forwarded("?s=1%2011")).toBe("");
    expect(forwarded(`?s=${"a".repeat(65)}`)).toBe("");
    expect(forwarded(`?s=${"a".repeat(64)}`)).toBe(`s=${"a".repeat(64)}`);
  });

  it("d は決めた値（00・01・1）のときだけ引き継ぐ", () => {
    expect(forwarded("?d=0")).toBe("");
    expect(forwarded("?d=10")).toBe("");
    expect(forwarded("?d=gakkan")).toBe("");
  });
});

describe("joinPageHref", () => {
  it("所属があれば ?d= を付ける", () => {
    expect(joinPageHref("01")).toBe("/join?d=01");
  });

  it("所属がなければクエリを付けない", () => {
    expect(joinPageHref()).toBe("/join");
  });
});

describe("joinFormUrl", () => {
  it("引き継ぐ値があれば仮入会フォームのクエリに付ける", () => {
    expect(joinFormUrl(new URLSearchParams("s=131&d=00"))).toBe(`${JOIN_FORM_URL}?s=131&d=00`);
  });

  it("引き継ぐ値がなければ仮入会フォームの URL のまま", () => {
    expect(joinFormUrl(new URLSearchParams())).toBe(JOIN_FORM_URL);
  });
});
