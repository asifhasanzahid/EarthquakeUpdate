import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_DATA: FaqItem[] = [
  {
    question: 'What is an earthquake and what causes it?',
    answer:
      "An earthquake is a sudden shaking of the Earth's crust caused by the rapid release of elastic strain energy accumulated along geological faults or tectonic plate boundaries. As tectonic plates collide, grind past each other, or pull apart, friction prevents them from sliding smoothly. When the built-up stress exceeds rock strength, fault rupture occurs, sending shockwaves (P-waves and S-waves) through the crust.",
  },
  {
    question: 'What is Earthquake Update?',
    answer:
      'Earthquake Update is a comprehensive real-time global seismic tracking platform that streams live event telemetry from leading seismological institutes including the USGS and EMSC. It offers interactive satellite maps, magnitude danger scales, hypocenter depth indicators, and citizen felt reports.',
  },
  {
    question: 'How fast is earthquake telemetry updated on this site?',
    answer:
      'The platform continuously polls live USGS and EMSC real-time GeoJSON API feeds, automatically synchronizing every 60 seconds with instant local updates whenever significant new seismic events occur worldwide.',
  },
  {
    question: 'What do the different earthquake magnitude levels mean?',
    answer:
      'Earthquake magnitude is measured logarithmically (e.g. Moment Magnitude Scale Mw). A Magnitude 3.0 is a minor tremor usually felt only indoors. Magnitude 5.0 causes rattling and minor masonry cracking. Magnitude 6.0–6.9 is strong and destructive in populated areas. Magnitude 7.0–7.9 is a major catastrophe capable of widespread building collapse, while 8.0+ is a great earthquake causing regional devastation.',
  },
  {
    question: 'How does focal depth affect earthquake shaking severity?',
    answer:
      'Shallow earthquakes (0–70 km depth) generate the most intense surface shaking and destruction because the seismic rupture occurs close to ground level. Deep-focus earthquakes (300–700 km depth) originate in subducting slabs in the mantle; their energy dissipates across a wider radius with reduced peak ground acceleration.',
  },
  {
    question: 'What should you do immediately during an earthquake?',
    answer:
      'Follow the internationally recognized safety guideline: Drop, Cover, and Hold On. Drop onto your hands and knees under a sturdy desk or table, protect your head and neck, and hold on until shaking stops. Stay away from glass windows and heavy unanchored furniture.',
  },
];

export const FaqSection: React.FC = () => {
  const [openIndices, setOpenIndices] = useState<number[]>([0, 1, 2]);

  const toggleIndex = (idx: number) => {
    if (openIndices.includes(idx)) {
      setOpenIndices(openIndices.filter((i) => i !== idx));
    } else {
      setOpenIndices([...openIndices, idx]);
    }
  };

  // Inject FAQPage Schema for Google SEO Rich Snippets
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      'mainEntity': FAQ_DATA.map((item) => ({
        '@type': 'Question',
        'name': item.question,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': item.answer,
        },
      })),
    };

    let script = document.getElementById('faq-schema-ld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'faq-schema-ld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.text = JSON.stringify(faqSchema);
  }, []);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
      {/* Title */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-xs sm:text-sm font-semibold uppercase tracking-wider mb-2.5">
          <HelpCircle className="w-4 h-4" />
          <span>Knowledge Base</span>
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-950 dark:text-white tracking-tight">
          Frequently Asked Questions
        </h2>
      </div>

      {/* Accordion Container */}
      <div className="bg-slate-50/80 dark:bg-[#131f37] border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-8 divide-y divide-slate-200 dark:divide-slate-800 shadow-xs">
        {FAQ_DATA.map((item, idx) => {
          const isOpen = openIndices.includes(idx);
          return (
            <div key={idx} className="py-4.5 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => toggleIndex(idx)}
                className="w-full flex items-center justify-between text-left group gap-4 cursor-pointer"
              >
                <span className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {item.question}
                </span>
                <span className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white shrink-0 transition">
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </span>
              </button>

              {isOpen && (
                <div className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed pr-4 font-normal">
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
