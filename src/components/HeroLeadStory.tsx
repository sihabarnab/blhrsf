import React from 'react';
import { Article, Language } from '../types';
import { translations } from '../data/translations';
import { ArrowRight, MapPin, Clock, FileDown, Share2, ShieldCheck } from 'lucide-react';

interface HeroLeadStoryProps {
  article: Article;
  language: Language;
  onReadArticle: (article: Article) => void;
}

export const HeroLeadStory: React.FC<HeroLeadStoryProps> = ({
  article,
  language,
  onReadArticle
}) => {
  const t = translations[language];

  return (
    <section className="bg-neutral-950 text-white relative overflow-hidden border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Top Tag & Location Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-neutral-800/80">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#c8102e] text-white text-[11px] font-black uppercase tracking-widest px-2.5 py-1 rounded">
              {t.hero.leadTag}
            </span>
            <span className="text-amber-400 font-mono text-xs font-semibold uppercase flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.categories[article.category]}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-neutral-400">
            <span className="flex items-center gap-1 text-neutral-300">
              <MapPin className="w-3.5 h-3.5 text-[#c8102e]" />
              {article.district ? `${article.district}, ` : ''}{t.divisions[article.division]}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {article.date} • {article.readTime}
            </span>
          </div>
        </div>

        {/* 2-Column Editorial Grid: Main Title & Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Bold Headline & Findings */}
          <div className="lg:col-span-7 space-y-5">
            <h2 
              onClick={() => onReadArticle(article)}
              className="text-2xl sm:text-3xl md:text-4xl font-black text-white font-editorial tracking-tight leading-tight hover:text-neutral-200 cursor-pointer transition-colors"
            >
              {article.title[language]}
            </h2>

            <p className="text-neutral-300 text-sm sm:text-base leading-relaxed font-sans-ui">
              {article.summary[language]}
            </p>

            {/* Key Findings Preview Pills */}
            {article.keyFindings && (
              <div className="bg-neutral-900/90 border border-neutral-800 rounded-lg p-4 space-y-2">
                <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  {t.hero.keyFindings}
                </div>
                <ul className="space-y-1.5 text-xs text-neutral-300">
                  {article.keyFindings[language].slice(0, 2).map((finding, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#c8102e] font-bold mt-0.5">•</span>
                      <span>{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Call to action buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                id="hero-read-investigation-btn"
                onClick={() => onReadArticle(article)}
                className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-5 py-2.5 rounded text-sm font-bold transition-all flex items-center gap-2 shadow-lg cursor-pointer"
              >
                <span>{t.hero.readFull}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onReadArticle(article)}
                className="bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-4 py-2.5 rounded text-xs font-semibold transition-colors flex items-center gap-1.5 border border-neutral-700 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5 text-neutral-300" />
                <span>{t.hero.downloadPdf}</span>
              </button>
            </div>
          </div>

          {/* Right Column: High-Impact Featured Media */}
          <div className="lg:col-span-5">
            <div 
              onClick={() => onReadArticle(article)}
              className="group relative rounded-xl overflow-hidden border border-neutral-800 shadow-2xl cursor-pointer bg-neutral-900"
            >
              <img 
                src={article.image} 
                alt={article.title[language]} 
                className="w-full h-72 sm:h-96 object-cover group-hover:scale-105 transition-transform duration-500 brightness-90 group-hover:brightness-100"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              
              <div className="absolute bottom-0 left-0 right-0 p-4 text-xs text-neutral-300 bg-neutral-950/80 backdrop-blur-sm border-t border-neutral-800">
                <p className="line-clamp-2 italic">
                  "{article.imageCaption[language]}"
                </p>
                <div className="mt-1 text-[11px] text-neutral-400 font-medium">
                  {t.hero.authorByline}: <span className="text-neutral-200 font-semibold">{article.author.name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
