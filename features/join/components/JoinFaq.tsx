import { JsonLd } from "@/components/seo/JsonLd";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { buildFaqPageJsonLd, FAQ_SECTIONS } from "@/lib/faq";

/**
 * 入会を検討している人向けのよくある質問。
 * 構造化データ（FAQPage）には、画面に表示している質問だけを入れる（表示していない質問をマークアップすると、検索エンジンのガイドラインに反するため）
 */
export function JoinFaq() {
  const faqJsonLd = buildFaqPageJsonLd(FAQ_SECTIONS.flatMap((section) => section.items));

  return (
    <section className="border-t border-slate-100 bg-white py-16 md:py-28">
      <JsonLd data={faqJsonLd} />
      <div className="mx-auto max-w-4xl px-6 md:px-12">
        <div className="mb-12 text-center md:mb-16">
          <Eyebrow className="mb-3">FAQ</Eyebrow>
          <h2 className="text-3xl leading-tight font-black text-slate-900 md:text-5xl">
            よくある質問
          </h2>
        </div>

        <div className="space-y-14">
          {FAQ_SECTIONS.map((section) => (
            <div key={section.title}>
              <h3 className="mb-6 text-xl font-bold text-slate-900 md:text-2xl">{section.title}</h3>
              <div className="space-y-4">
                {section.items.map((item) => (
                  <Card key={item.q} className="reveal">
                    <div className="mb-3 flex items-start gap-3">
                      <span className="font-mono text-lg font-bold text-brand-700" aria-hidden>
                        Q.
                      </span>
                      <h4 className="text-lg font-semibold text-slate-900">{item.q}</h4>
                    </div>
                    <p className="leading-relaxed text-slate-600 md:pl-8">{item.a}</p>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
