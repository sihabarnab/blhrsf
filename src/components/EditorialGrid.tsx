import React from 'react';
import { Article, Language } from '../types';
import { translations } from '../data/translations';
import { MapPin, Clock, ArrowRight } from 'lucide-react';

interface EditorialGridProps {
  articles: Article[];
  language: Language;
  onReadArticle: (article: Article) => void;
}

export const EditorialGrid: React.FC<EditorialGridProps> = ({
  articles,
  language,
  onReadArticle
}) => {
  const t = translations[language];

  // Pick top 3 featured articles that are not the lead story
  const featuredStories = articles.filter(a => !a.isLeadStory).slice(0, 3);

  return (
    <section className="py-10 bg-white border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8 pb-3 border-b-2 border-neutral-900">
          <h2 className="text-xl sm:text-2xl font-black text-neutral-900 font-editorial tracking-tight">
            {t.sections.topStories}
          </h2>
          <span className="text-xs font-bold text-[#c8102e] uppercase tracking-wider">
            {language === 'bn' ? 'ফ্যাক্ট-ফাইন্ডিং ও বিশ্লেষণ' : 'Fact-Finding & Analysis'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredStories.map((article) => (
            <article 
              key={article.id}
              onClick={() => onReadArticle(article)}
              className="group flex flex-col justify-between cursor-pointer space-y-4"
            >
              <div className="space-y-3">
                {/* Image */}
                <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-neutral-100 border border-neutral-200">
                  <img 
                    src={article.image} 
                    alt={article.title[language]}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute top-2.5 left-2.5 bg-neutral-900/90 text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded backdrop-blur-xs">
                    {t.categories[article.category]}
                  </span>
                </div>

                {/* Meta info */}
                <div className="flex items-center gap-3 text-[11px] text-neutral-500 font-medium">
                  <span className="flex items-center gap-1 text-[#c8102e] font-semibold">
                    <MapPin className="w-3 h-3" />
                    {article.district ? `${article.district}, ` : ''}{t.divisions[article.division]}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {article.date}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-base sm:text-lg font-bold text-neutral-900 group-hover:text-[#c8102e] font-editorial leading-snug transition-colors">
                  {article.title[language]}
                </h3>

                {/* Summary */}
                <p className="text-xs text-neutral-600 line-clamp-3 leading-relaxed font-sans-ui">
                  {article.summary[language]}
                </p>
              </div>

              {/* Read Action */}
              <div className="pt-2 flex items-center gap-1 text-xs font-bold text-neutral-900 group-hover:text-[#c8102e] transition-colors">
                <span>{language === 'bn' ? 'বিস্তারিত পড়ুন' : 'Read Article'}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
