import React from 'react';
import { Scale, CheckCircle2, ShieldCheck, HeartHandshake } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';

interface VictoriesSectionProps {
  language: Language;
}

export const VictoriesSection: React.FC<VictoriesSectionProps> = ({ language }) => {
  const t = translations[language];

  const stories = [
    {
      id: 'vic-1',
      title: {
        bn: '৪ বছর পর বিনা বিচারে আটক দরিদ্র করিমুল্লাহর মুক্তি',
        en: 'Freedom Restored: Indigent Undertrial Karim Ullah Released After 4 Years'
      },
      outcome: {
        bn: 'সুপ্রিম কোর্টে বিএলএইচআরএসএফ-এর জরুরি ফৌজদারি রিটের মাধ্যমে জামিন ও ক্ষতিপূরণ প্রদান।',
        en: 'High Court Division granted unconditional bail following BLHRSF urgent writ petition.'
      },
      district: 'Sylhet',
      date: 'February 2026'
    },
    {
      id: 'vic-2',
      title: {
        bn: 'দিনাজপুরের ক্ষুদ্র নৃগোষ্ঠী সাঁওতাল পরিবারের ঐতিহ্যগত জমি উদ্ধার',
        en: 'Ancestral Land Title Secured for 45 Indigenous Santal Families in Dinajpur'
      },
      outcome: {
        bn: 'ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইনের আওতায় জেলা জজ আদালত থেকে স্থায়ী নিষেধাজ্ঞা ও স্বত্ব জারি।',
        en: 'Secured permanent court injunction halting unlawful commercial grab of ethnic farmland.'
      },
      district: 'Dinajpur',
      date: 'January 2026'
    },
    {
      id: 'vic-3',
      title: {
        bn: '৮৪ জন মফস্বল সাংবাদিকের বিরুদ্ধে হয়রানিমূলক সাইবার মামলার নিষ্পত্তি',
        en: 'Bail & Case Dismissal Secured for 84 Rural Investigative Journalists'
      },
      outcome: {
        bn: 'সাইবার ট্রাইব্যুনালে উদ্দেশ্যপ্রণোদিত অভিযোগের বিরুদ্ধে বিএলএইচআরএসএফ প্যানেলের কার্যকর আইনি লড়াই।',
        en: 'Successfully quashed malicious proceedings defending free press and public transparency.'
      },
      district: 'Dhaka & Nationwide',
      date: 'December 2025'
    }
  ];

  return (
    <section className="py-12 bg-neutral-900 text-white border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-neutral-800 gap-3">
          <div>
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-4 h-4" />
              {language === 'bn' ? 'প্রভাব ও সাফল্য' : 'Justice & Impact'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black font-editorial tracking-tight">
              {t.sections.victoryStories}
            </h2>
          </div>
          <p className="text-xs text-neutral-400 max-w-sm">
            {t.sections.victoryStoriesDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stories.map((story) => (
            <div 
              key={story.id}
              className="bg-neutral-800/80 border border-neutral-700/80 rounded-xl p-5 space-y-4 hover:border-amber-400/50 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="bg-emerald-950 text-emerald-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {language === 'bn' ? 'সফল নিষ্পত্তি' : 'Resolved Case'}
                  </span>
                  <span className="text-neutral-400 text-[11px]">
                    {story.date}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white font-editorial leading-snug">
                  {story.title[language]}
                </h3>

                <p className="text-xs text-neutral-300 leading-relaxed font-sans-ui">
                  {story.outcome[language]}
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-700/60 flex items-center justify-between text-[11px] text-neutral-400">
                <span className="font-semibold text-neutral-300">{story.district}</span>
                <span className="text-amber-400 font-semibold">{language === 'bn' ? 'বিএলএইচআরএসএফ লিগ্যাল উইং' : 'BLHRSF Legal Wing'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
