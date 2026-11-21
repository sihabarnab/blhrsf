import React from 'react';
import { Gavel, Map, Users, FileCheck2, Landmark } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';

interface ImpactStatsProps {
  language: Language;
}

export const ImpactStats: React.FC<ImpactStatsProps> = ({ language }) => {
  const t = translations[language];

  const statsList = [
    {
      label: t.stats.casesResolved,
      value: t.stats.casesResolvedNum,
      icon: <Gavel className="w-6 h-6 text-amber-400" />,
      desc: language === 'bn' ? 'বিনামূল্যে আইনি সেবা ও জামিন' : 'Pro-bono court defense & bail'
    },
    {
      label: t.stats.districtsCovered,
      value: t.stats.districtsCoveredNum,
      icon: <Map className="w-6 h-6 text-emerald-400" />,
      desc: language === 'bn' ? 'সমগ্র বাংলাদেশে জেলা সমন্বয়' : 'Nationwide district network'
    },
    {
      label: t.stats.panelLawyers,
      value: t.stats.panelLawyersNum,
      icon: <Users className="w-6 h-6 text-sky-400" />,
      desc: language === 'bn' ? 'সুপ্রিম কোর্ট ও জেলা বার সদস্য' : 'Supreme Court & Bar Advocates'
    },
    {
      label: t.stats.factFindingMissions,
      value: t.stats.factFindingMissionsNum,
      icon: <FileCheck2 className="w-6 h-6 text-rose-400" />,
      desc: language === 'bn' ? 'নিরপেক্ষ তথ্যানুসন্ধান ও সাক্ষ্য' : 'Independent field fact-findings'
    },
    {
      label: t.stats.pilWrits,
      value: t.stats.pilWritsNum,
      icon: <Landmark className="w-6 h-6 text-indigo-400" />,
      desc: language === 'bn' ? 'হাইকোর্টে জনস্বার্থ রিট পিটিশন' : 'High Court public interest writs'
    }
  ];

  return (
    <section className="bg-neutral-950 text-white py-12 border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#c8102e] mb-1 block">
            {language === 'bn' ? 'বিএলএইচআরএসএফ-এর জাতীয় প্রভাব' : 'Our National Impact'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-editorial tracking-tight">
            {language === 'bn' ? 'ন্যায্য বিচার ও মানবাধিকার সুরক্ষায় আমাদের ভূমিকা' : 'Advancing Justice & Human Rights in Bangladesh'}
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {statsList.map((stat, i) => (
            <div 
              key={i} 
              className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-5 text-center flex flex-col items-center justify-center space-y-2 hover:border-neutral-700 transition-colors"
            >
              <div className="p-2.5 rounded-full bg-neutral-800/80 mb-1">
                {stat.icon}
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight">
                {stat.value}
              </div>
              <div className="text-xs font-bold text-neutral-300 leading-tight">
                {stat.label}
              </div>
              <div className="text-[11px] text-neutral-500 font-medium">
                {stat.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
