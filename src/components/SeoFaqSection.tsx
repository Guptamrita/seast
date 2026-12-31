import React, { useEffect, useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

interface SeoFaqSectionProps {
  heading: string;
  subheading?: string;
  items: FaqItem[];
  schemaId: string;
}

/**
 * Renders a semantic FAQ accordion and injects FAQPage JSON-LD structured data
 * so search engines can index rich Q&A snippets.
 */
export const SeoFaqSection: React.FC<SeoFaqSectionProps> = ({
  heading,
  subheading,
  items,
  schemaId,
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    const scriptId = `faq-schema-${schemaId}`;
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }

    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) {
        existing.remove();
      }
    };
  }, [items, schemaId]);

  return (
    <section
      aria-labelledby={`faq-heading-${schemaId}`}
      className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm mt-8"
    >
      <div className="flex items-start gap-3 mb-6">
        <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
          <HelpCircle size={20} />
        </div>
        <div>
          <h2
            id={`faq-heading-${schemaId}`}
            className="text-xl sm:text-2xl font-heading font-bold text-slate-900"
          >
            {heading}
          </h2>
          {subheading && (
            <p className="text-sm text-slate-500 mt-1">{subheading}</p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.question}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/60 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-100/70 transition-colors"
              >
                <h3 className="text-sm sm:text-base font-bold text-slate-800">
                  {item.question}
                </h3>
                <ChevronDown
                  size={18}
                  className={`text-slate-500 shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-200/60 pt-3 bg-white">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default SeoFaqSection;
