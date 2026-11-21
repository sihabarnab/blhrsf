import React, { useState, useMemo } from 'react';
import { Article, HumanRightsTopic, BangladeshDivision, ArticleCategory, Language } from '../types';
import { translations } from '../data/translations';
import { Search, Filter, MapPin, Clock, ArrowRight, RotateCcw, Shield } from 'lucide-react';

interface RecentReportsFeedProps {
  articles: Article[];
  language: Language;
  onReadArticle: (article: Article) => void;
  selectedTopic: HumanRightsTopic | 'all';
  onSelectTopic: (topic: HumanRightsTopic | 'all') => void;
}

export const RecentReportsFeed: React.FC<RecentReportsFeedProps> = ({
  articles,
  language,
  onReadArticle,
  selectedTopic,
  onSelectTopic
}) => {
  const [selectedDivision, setSelectedDivision] = useState<BangladeshDivision | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<ArticleCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const t = translations[language];

  const divisionsList: { key: BangladeshDivision | 'all'; name: string }[] = [
    { key: 'all', name: language === 'bn' ? 'সকল বিভাগ' : 'All Divisions' },
    { key: 'Dhaka', name: t.divisions.Dhaka },
    { key: 'Chattogram', name: t.divisions.Chattogram },
    { key: 'Rajshahi', name: t.divisions.Rajshahi },
    { key: 'Khulna', name: t.divisions.Khulna },
    { key: 'Barishal', name: t.divisions.Barishal },
    { key: 'Sylhet', name: t.divisions.Sylhet },
    { key: 'Rangpur', name: t.divisions.Rangpur },
    { key: 'Mymensingh', name: t.divisions.Mymensingh },
    { key: 'National', name: t.divisions.National },
  ];

  const categoriesList: { key: ArticleCategory | 'all'; name: string }[] = [
    { key: 'all', name: language === 'bn' ? 'সকল ধরন' : 'All Types' },
    { key: 'INVESTIGATION', name: t.categories.INVESTIGATION },
    { key: 'REPORT', name: t.categories.REPORT },
    { key: 'LEGAL_BRIEF', name: t.categories.LEGAL_BRIEF },
    { key: 'DISPATCH', name: t.categories.DISPATCH },
    { key: 'PRESS_RELEASE', name: t.categories.PRESS_RELEASE },
  ];

  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      const matchTopic = selectedTopic === 'all' || art.topic === selectedTopic;
      const matchDivision = selectedDivision === 'all' || art.division === selectedDivision;
      const matchCategory = selectedCategory === 'all' || art.category === selectedCategory;
      const matchSearch = searchQuery.trim() === '' || 
        art.title[language].toLowerCase().includes(searchQuery.toLowerCase()) ||
        art.summary[language].toLowerCase().includes(searchQuery.toLowerCase()) ||
        (art.district && art.district.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchTopic && matchDivision && matchCategory && matchSearch;
    });
  }, [articles, selectedTopic, selectedDivision, selectedCategory, searchQuery, language]);

  const resetFilters = () => {
    onSelectTopic('all');
    setSelectedDivision('all');
    setSelectedCategory('all');
    setSearchQuery('');
  };

  const hasActiveFilters = selectedTopic !== 'all' || selectedDivision !== 'all' || selectedCategory !== 'all' || searchQuery !== '';

  return (
    <section id="editorial-feed-section" className="py-12 bg-[#f8f9fa] border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header and Search Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-neutral-300">
          <div>
            <h2 className="text-2xl font-black text-neutral-900 font-editorial tracking-tight">
              {t.sections.recentFeed}
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              {language === 'bn' 
                ? `মোট ${filteredArticles.length}টি অনুসন্ধানী নথি ও প্রকাশনা প্রদর্শিত হচ্ছে` 
                : `Displaying ${filteredArticles.length} investigative documents and reports`}
            </p>
          </div>

          {/* Search Input Box */}
          <div className="relative w-full md:w-80">
            <input 
              type="text"
              placeholder={language === 'bn' ? 'প্রতিবেদন বা জেলা অনুসন্ধান করুন...' : 'Search reports or districts...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white rounded-lg border border-neutral-300 focus:outline-none focus:border-[#c8102e] text-neutral-900"
            />
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-neutral-400 hover:text-neutral-700 text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap items-center gap-2 mb-8 bg-white p-3.5 rounded-xl border border-neutral-200 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-700 mr-2">
            <Filter className="w-3.5 h-3.5 text-[#c8102e]" />
            <span>{language === 'bn' ? 'ফিল্টার:' : 'Filter:'}</span>
          </div>

          {/* Division Selector */}
          <select
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value as any)}
            className="text-xs bg-neutral-50 border border-neutral-300 text-neutral-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#c8102e]"
          >
            {divisionsList.map(div => (
              <option key={div.key} value={div.key}>{div.name}</option>
            ))}
          </select>

          {/* Category Selector */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as any)}
            className="text-xs bg-neutral-50 border border-neutral-300 text-neutral-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#c8102e]"
          >
            {categoriesList.map(cat => (
              <option key={cat.key} value={cat.key}>{cat.name}</option>
            ))}
          </select>

          {/* Active Topic Chip (if any) */}
          {selectedTopic !== 'all' && (
            <span className="flex items-center gap-1 text-xs bg-red-100 text-[#c8102e] font-semibold px-2.5 py-1 rounded-full border border-red-200">
              <span>{t.topics[selectedTopic]}</span>
              <button onClick={() => onSelectTopic('all')} className="ml-1 hover:text-red-900 font-bold">×</button>
            </span>
          )}

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="ml-auto text-xs text-neutral-500 hover:text-neutral-900 flex items-center gap-1 font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{language === 'bn' ? 'ফিল্টার মুছুন' : 'Reset'}</span>
            </button>
          )}
        </div>

        {/* Article Cards Grid */}
        {filteredArticles.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-neutral-200">
            <Shield className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-neutral-700">
              {language === 'bn' ? 'কোনো প্রতিবেদন পাওয়া যায়নি' : 'No reports found matching your criteria'}
            </h3>
            <p className="text-xs text-neutral-500 mt-1">
              {language === 'bn' ? 'অনুগ্রহ করে ভিন্ন কিওয়ার্ড বা ফিল্টার ব্যবহার করে আবার চেষ্টা করুন।' : 'Try adjusting your search query or reset filters.'}
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 bg-[#c8102e] text-white text-xs font-bold px-4 py-2 rounded shadow-sm hover:bg-[#a50d24]"
            >
              {language === 'bn' ? 'সকল প্রতিবেদন দেখুন' : 'View All Reports'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => (
              <div 
                key={article.id}
                onClick={() => onReadArticle(article)}
                className="bg-white rounded-xl overflow-hidden border border-neutral-200 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  {/* Photo with Badge */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                    <img 
                      src={article.image} 
                      alt={article.title[language]} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="bg-[#121212] text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                        {t.categories[article.category]}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-[11px] text-neutral-500">
                      <span className="flex items-center gap-1 text-[#c8102e] font-semibold">
                        <MapPin className="w-3 h-3" />
                        {article.district ? `${article.district}, ` : ''}{t.divisions[article.division]}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {article.date}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-neutral-900 group-hover:text-[#c8102e] font-editorial leading-snug transition-colors">
                      {article.title[language]}
                    </h3>

                    <p className="text-xs text-neutral-600 line-clamp-3 leading-relaxed font-sans-ui">
                      {article.summary[language]}
                    </p>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="p-5 pt-0 border-t border-neutral-100 mt-2 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-neutral-500 font-medium truncate max-w-[180px]">
                    {article.author.name}
                  </span>
                  <span className="text-[#c8102e] font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>{language === 'bn' ? 'পড়ুন' : 'Read'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
