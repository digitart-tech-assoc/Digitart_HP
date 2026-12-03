import { describe, expect, it } from "vitest";

import { ORGANIZATION_ID } from "@/lib/constants";
import { buildFaqPageJsonLd, FAQ_SECTIONS } from "@/lib/faq";

describe("buildFaqPageJsonLd", () => {
  it("質問と答えを、渡された順に Question と Answer にする", () => {
    const jsonLd = buildFaqPageJsonLd([
      { q: "質問1", a: "答え1" },
      { q: "質問2", a: "答え2" },
    ]);

    expect(jsonLd).toEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      about: { "@id": ORGANIZATION_ID },
      mainEntity: [
        {
          "@type": "Question",
          name: "質問1",
          acceptedAnswer: { "@type": "Answer", text: "答え1" },
        },
        {
          "@type": "Question",
          name: "質問2",
          acceptedAnswer: { "@type": "Answer", text: "答え2" },
        },
      ],
    });
  });
});

describe("FAQ_SECTIONS", () => {
  it("同じ質問が 2 回出てこない（FAQPage に重複した Question を入れないため）", () => {
    const questions = FAQ_SECTIONS.flatMap((section) => section.items.map((item) => item.q));
    expect(new Set(questions).size).toBe(questions.length);
  });
});
