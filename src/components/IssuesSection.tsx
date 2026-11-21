import React from 'react';
import { 
  MessageSquare, 
  Heart, 
  ShieldCheck, 
  Users, 
  Briefcase, 
  Lock, 
  TreePine, 
  Compass, 
  KeyRound, 
  Gavel,
  ArrowRight
} from 'lucide-react';
import { HumanRightsTopic, Language } from '../types';
import { translations } from '../data/translations';

interface IssuesSectionProps {
  language: Language;
  onSelectTopic: (topic: HumanRightsTopic) => void;
  activeTopic: HumanRightsTopic | 'all';
}

export const IssuesSection: React.FC<IssuesSectionProps> = ({
  language,
  onSelectTopic,
  activeTopic
}) => {
  const t = translations[language];

  const topicConfig: { key: HumanRightsTopic; icon: React.ReactNode; count: number }[] = [
    { key: 'freedom_of_speech', icon: <MessageSquare className="w-5 h-5" />, count: 38 },
    { key: 'women_and_children', icon: <Heart className="w-5 h-5" />, count: 54 },
    { key: 'extrajudicial_justice', icon: <ShieldCheck className="w-5 h-5" />, count: 29 },
    { key: 'minority_rights', icon: <Users className="w-5 h-5" />, count: 22 },
    { key: 'labor_rights', icon: <Briefcase className="w-5 h-5" />, count: 31 },
    { key: 'digital_security', icon: <Lock className="w-5 h-5" />, count: 26 },
    { key: 'environmental_justice', icon: <TreePine className="w-5 h-5" />, count: 19 },
    { key: 'refugee_and_border', icon: <Compass className="w-5 h-5" />, count: 18 },
    { key: 'prison_reform', icon: <KeyRound className="w-5 h-5" />, count: 42 },
    { key: 'legal_aid_access', icon: <Gavel className="w-5 h-5" />, count: 65 },
  ];

  return (
    <section className="py-12 bg-neutral-900 text-white border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-neutral-800 gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#c8102e] mb-1 block">
              {language === 'bn' ? 'মানবাধিকার ফোরাম' : 'Human Rights Priority Areas'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black font-editorial tracking-tight">
              {t.sections.exploreByTopic}
            </h2>
          </div>
          <p className="text-xs text-neutral-400 max-w-md">
            {t.sections.exploreByTopicDesc}
          </p>
        </div>

        {/* 10 Topic Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {topicConfig.map((item) => {
            const isSelected = activeTopic === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  onSelectTopic(item.key);
                  const el = document.getElementById('editorial-feed-section');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 group ${
                  isSelected 
                    ? 'bg-[#c8102e] border-[#c8102e] text-white shadow-lg' 
                    : 'bg-neutral-800/80 border-neutral-700/80 hover:bg-neutral-800 hover:border-neutral-600 text-neutral-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-lg ${isSelected ? 'bg-white/20 text-white' : 'bg-neutral-900 text-amber-400'}`}>
                    {item.icon}
                  </div>
                  <span className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-neutral-900 text-neutral-400'}`}>
                    {item.count}
                  </span>
                </div>

                <div>
                  <h3 className="text-xs sm:text-sm font-bold leading-tight line-clamp-2">
                    {t.topics[item.key]}
                  </h3>
                  <div className="mt-2 flex items-center gap-1 text-[11px] font-medium opacity-80 group-hover:opacity-100">
                    <span>{language === 'bn' ? 'প্রতিবেদন দেখুন' : 'Explore'}</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
