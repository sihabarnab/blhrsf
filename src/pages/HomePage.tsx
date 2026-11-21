import React from 'react';
import { Language, HumanRightsTopic, Article, CommitteeMember } from '../types';
import { sampleArticles } from '../data/articles';
import { translations } from '../data/translations';
import { BookOpen, ArrowRight, Filter } from 'lucide-react';

// Components
import { AnimatedHeroSection } from '../components/AnimatedHeroSection';
import { QuickActionHub } from '../components/QuickActionHub';
import { ServicesSection } from '../components/ServicesSection';
import { ExecutiveCommitteeSection } from '../components/ExecutiveCommitteeSection';
import { ImpactStats } from '../components/ImpactStats';
import { UrgentAppealsSection } from '../components/UrgentAppealsSection';
import { VictoriesSection } from '../components/VictoriesSection';

interface HomePageProps {
  language: Language;
  selectedTopic?: HumanRightsTopic | 'all';
  onSelectTopic?: (topic: HumanRightsTopic | 'all') => void;
  committeeMembersList: CommitteeMember[];
  onOpenArticle?: (article: Article) => void;
  onOpenMemberVerification: (member: CommitteeMember) => void;
  onNavigate: (route: string) => void;
  onOpenLegalAid?: () => void;
  onOpenViolationReport?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  language,
  selectedTopic = 'all',
  onSelectTopic,
  committeeMembersList,
  onOpenArticle,
  onOpenMemberVerification,
  onNavigate,
  onOpenLegalAid,
  onOpenViolationReport
}) => {
  const t = translations[language];
  const filteredArticles = selectedTopic === 'all'
    ? sampleArticles.slice(0, 3)
    : sampleArticles.filter((a) => a.topic === selectedTopic);

  const quickTopics: HumanRightsTopic[] = [
    'freedom_of_speech',
    'women_and_children',
    'extrajudicial_justice',
    'minority_rights',
    'prison_reform'
  ];

  const handleOpenAid = () => {
    if (onOpenLegalAid) onOpenLegalAid();
    else onNavigate('/legal-aid');
  };

  const handleOpenViolation = () => {
    if (onOpenViolationReport) onOpenViolationReport();
    else onNavigate('/legal-aid?mode=violation');
  };

  return (
    <main className="flex-1">
      {/* 1. Animated Cyber Shield & Holographic Justice Hero + Foundation Introduction */}
      <AnimatedHeroSection
        language={language}
        onOpenLegalAid={handleOpenAid}
        onOpenViolationReport={handleOpenViolation}
        onOpenAbout={() => onNavigate('/about')}
      />

      {/* 2. 3 Quick Action Centers (Legal Aid / Violation Complaint / Case Status) */}
      <QuickActionHub
        language={language}
        onOpenLegalAid={handleOpenAid}
        onOpenViolationReport={handleOpenViolation}
        onOpenCaseTracker={() => onNavigate('/tracker')}
      />

      {/* 3. Services & Field Events Section */}
      <ServicesSection
        language={language}
        onOpenLegalAid={handleOpenAid}
        onOpenViolationReport={handleOpenViolation}
      />

      {/* 4. Investigative Dispatches & Topic-Filtered Human Rights Reports */}
      <section id="human-rights-dispatches" className="py-12 px-4 sm:px-6 bg-white border-t border-neutral-200">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-200 pb-4">
            <div>
              <div className="flex items-center gap-2 text-[#c8102e] text-xs font-bold uppercase tracking-wider mb-1">
                <BookOpen className="w-4 h-4" />
                <span>{language === 'bn' ? 'মানবাধিকার অনুসন্ধান ও প্রতিবেদন' : 'Human Rights Dispatches & Investigations'}</span>
              </div>
              <h2 className="text-2xl font-extrabold text-neutral-900 font-editorial">
                {language === 'bn' ? 'মাঠ পর্যায়ের অনুসন্ধান ও বিশেষ প্রতিবেদন' : 'Field Fact-Finding & Investigative Reports'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/publications')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c8102e] hover:underline cursor-pointer"
            >
              <span>{language === 'bn' ? 'সকল বার্ষিক প্রতিবেদন দেখুন' : 'View All Annual Reports'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Topic Filter Bar */}
          {onSelectTopic && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-500 mr-1">
                <Filter className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'বিষয়:' : 'Topic:'}</span>
              </span>
              <button
                type="button"
                onClick={() => onSelectTopic('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedTopic === 'all'
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {language === 'bn' ? 'সকল প্রতিবেদন' : 'All Dispatches'}
              </button>
              {quickTopics.map((topicKey) => (
                <button
                  key={topicKey}
                  type="button"
                  onClick={() => onSelectTopic(topicKey)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedTopic === topicKey
                      ? 'bg-[#c8102e] text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {t.topics[topicKey]}
                </button>
              ))}
            </div>
          )}

          {/* Articles Grid */}
          {filteredArticles.length === 0 ? (
            <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-8 text-center space-y-3">
              <p className="text-sm text-neutral-600">
                {language === 'bn' ? 'এই বিষয়ে কোনো নির্দিষ্ট প্রতিবেদন পাওয়া যায়নি।' : 'No reports found for this topic.'}
              </p>
              {onSelectTopic && (
                <button
                  type="button"
                  onClick={() => onSelectTopic('all')}
                  className="bg-neutral-900 text-white px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
                >
                  {language === 'bn' ? 'সকল প্রতিবেদন দেখুন' : 'Show All Reports'}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredArticles.map((art) => (
                <article
                  key={art.id}
                  onClick={() => onOpenArticle && onOpenArticle(art)}
                  className="bg-neutral-50 rounded-xl border border-neutral-200 overflow-hidden hover:shadow-md transition-all flex flex-col cursor-pointer group"
                >
                  <div className="aspect-[16/9] bg-neutral-200 overflow-hidden relative">
                    <img
                      src={art.image}
                      alt={art.title[language]}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-[#c8102e] text-white text-[10px] font-bold px-2.5 py-0.5 rounded uppercase">
                      {art.category}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="text-[11px] font-mono text-neutral-500">
                        {art.division} • {art.date}
                      </div>
                      <h3 className="text-base font-bold text-neutral-900 group-hover:text-[#c8102e] transition-colors leading-snug line-clamp-2">
                        {art.title[language]}
                      </h3>
                      <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3">
                        {art.summary[language]}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-neutral-200 flex items-center justify-between text-xs font-bold text-[#c8102e]">
                      <span>{language === 'bn' ? 'বিস্তারিত প্রতিবেদন পড়ুন' : 'Read Full Dispatch'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Central Executive Committee Section with View All Link to /committee */}
      <ExecutiveCommitteeSection
        language={language}
        members={committeeMembersList}
        onOpenFullModal={() => onNavigate('/committee')}
        onOpenMemberVerification={onOpenMemberVerification}
        onOpenMembershipApplication={() => onNavigate('/apply-membership')}
      />

      {/* 6. Urgent Citizen Action & Petitions */}
      <UrgentAppealsSection
        language={language}
      />

      {/* 7. Victories & Justice Stories */}
      <VictoriesSection
        language={language}
      />

      {/* 8. National Scale & Impact Metrics */}
      <ImpactStats
        language={language}
      />
    </main>
  );
};
