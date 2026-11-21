import React, { useState, useEffect } from 'react';
import { 
  X, 
  MapPin, 
  Clock, 
  Share2, 
  FileDown, 
  CheckCircle2, 
  Scale, 
  BookOpen, 
  ShieldAlert, 
  Check, 
  Printer,
  ChevronRight
} from 'lucide-react';
import { Article, Language } from '../types';
import { translations } from '../data/translations';
import { generateDocumentPdf, triggerPrintWithPdfFallback } from '../utils/pdfHelpers';

interface ArticleDetailModalProps {
  article: Article | null;
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onOpenLegalAid: () => void;
}

export const ArticleDetailModal: React.FC<ArticleDetailModalProps> = ({
  article,
  isOpen,
  onClose,
  language,
  onOpenLegalAid
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !article) return null;

  const t = translations[language] || translations.bn;

  const handleShare = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(window.location.href);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.warn('Clipboard write prevented:', err);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const exportFn = () =>
        generateDocumentPdf({
          fileName: `BLHRSF-Report-${article.id}.pdf`,
          headerSubtitle: `${t.categories[article.category]} • ${t.topics[article.topic]}`,
          title: article.title[language],
          metaRows: [
            [language === 'bn' ? 'প্রতিবেদক / লেখক:' : 'Author:', `${article.author.name} (${article.author.title[language]})`],
            [language === 'bn' ? 'অবস্থান / বিভাগ:' : 'Location:', `${article.district ? `${article.district}, ` : ''}${t.divisions[article.division]}`],
            [language === 'bn' ? 'প্রকাশের তারিখ:' : 'Published:', `${article.date} (${article.readTime})`],
            [language === 'bn' ? 'রেফারেন্স নং:' : 'Reference:', `BLHRSF-REF-${article.id.toUpperCase()}`],
          ],
          sections: [
            {
              heading: language === 'bn' ? 'সারসংক্ষেপ' : 'Executive Summary',
              lines: [article.summary[language]],
            },
            ...(article.keyFindings
              ? [
                  {
                    heading: t.hero.keyFindings,
                    lines: article.keyFindings[language].map((item, idx) => `${idx + 1}. ${item}`),
                  },
                ]
              : []),
            {
              heading: language === 'bn' ? 'বিস্তারিত প্রতিবেদন' : 'Full Investigation Dispatch',
              lines: article.content[language],
            },
            ...(article.recommendations
              ? [
                  {
                    heading: t.hero.recommendations,
                    lines: article.recommendations[language].map((rec, idx) => `[${idx + 1}] ${rec}`),
                  },
                ]
              : []),
            ...(article.legalReferences && article.legalReferences.length > 0
              ? [
                  {
                    heading: language === 'bn' ? 'সংশ্লিষ্ট আইন ও সাংবিধানিক রেফারেন্স' : 'Legal Citations',
                    lines: [article.legalReferences.join(' • ')],
                  },
                ]
              : []),
          ],
        });
      triggerPrintWithPdfFallback(exportFn);
    } catch (err) {
      console.warn('Article PDF export warning:', err);
    } finally {
      setTimeout(() => setDownloadingPdf(false), 500);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-neutral-200 flex flex-col justify-between">
        {/* Top Sticky Bar */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-neutral-200 px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-[#121212] text-white text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded">
              {t.categories[article.category]}
            </span>
            <span className="text-xs font-semibold text-[#c8102e]">
              {t.topics[article.topic]}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Share"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{copiedLink ? (language === 'bn' ? 'লিংক কপি হয়েছে' : 'Link Copied') : t.hero.shareReport}</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span className="hidden sm:inline">{downloadingPdf ? (language === 'bn' ? 'প্রস্তুত হচ্ছে...' : 'Preparing...') : t.hero.downloadPdf}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors ml-2"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Article Editorial Body */}
        <div className="p-6 sm:p-10 space-y-8">
          {/* Header Area */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-xs text-neutral-500">
              <span className="flex items-center gap-1 text-[#c8102e] font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                {article.district ? `${article.district}, ` : ''}{t.divisions[article.division]}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {article.date} ({article.readTime})
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-neutral-900 font-editorial leading-tight tracking-tight">
              {article.title[language]}
            </h1>

            <div className="pt-2 pb-1 border-b border-neutral-200 flex items-center justify-between text-xs text-neutral-600">
              <div>
                <span className="text-neutral-400">{t.hero.authorByline}:</span>{' '}
                <strong className="text-neutral-900">{article.author.name}</strong> ({article.author.title[language]})
              </div>
              <div className="text-[11px] font-mono text-neutral-400">
                BLHRSF-REF-{article.id.toUpperCase()}
              </div>
            </div>
          </div>

          {/* Lead Summary Callout */}
          <div className="bg-neutral-50 border-l-4 border-[#c8102e] p-5 rounded-r-xl">
            <p className="text-sm sm:text-base text-neutral-800 font-editorial italic leading-relaxed">
              "{article.summary[language]}"
            </p>
          </div>

          {/* Featured Photo with caption */}
          <div className="space-y-2">
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200">
              <img 
                src={article.image} 
                alt={article.title[language]} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="text-xs text-neutral-500 italic text-center">
              {article.imageCaption[language]}
            </p>
          </div>

          {/* Key Findings Box */}
          {article.keyFindings && (
            <div className="bg-neutral-900 text-white p-6 rounded-xl space-y-3 shadow-md">
              <div className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                {t.hero.keyFindings} (Key Investigative Findings)
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-neutral-200">
                {article.keyFindings[language].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Paragraphs */}
          <div className="space-y-4 text-sm sm:text-base text-neutral-800 leading-relaxed font-sans-ui">
            {article.content[language].map((p, i) => (
              <p key={i} className="text-justify">
                {p}
              </p>
            ))}
          </div>

          {/* Recommendations Box */}
          {article.recommendations && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 space-y-3">
              <h4 className="text-sm font-bold text-[#c8102e] uppercase tracking-wider flex items-center gap-2">
                <Scale className="w-4 h-4" />
                {t.hero.recommendations}
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-red-950">
                {article.recommendations[language].map((rec, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-bold text-[#c8102e] mt-0.5">[{i + 1}]</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Legal Citations */}
          {article.legalReferences && (
            <div className="bg-neutral-100 p-4 rounded-xl border border-neutral-200 space-y-2">
              <div className="text-xs font-bold text-neutral-700 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-neutral-500" />
                <span>{language === 'bn' ? 'সংশ্লিষ্ট আইন ও সাংবিধানিক রেফারেন্স' : 'Constitutional & Legal Citations'}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {article.legalReferences.map((ref, idx) => (
                  <span key={idx} className="bg-white px-3 py-1 rounded text-xs font-mono text-neutral-800 border border-neutral-300">
                    {ref}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Call to Action */}
          <div className="bg-neutral-900 text-white rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-base font-bold font-editorial">
                {language === 'bn' ? 'আপনি কি এই জাতীয় মানবাধিকার লঙ্ঘনের শিকার?' : 'Facing Similar Human Rights Violations?'}
              </h4>
              <p className="text-xs text-neutral-300 mt-1">
                {language === 'bn' ? 'আমাদের প্যানেল আইনজীবীরা আপনাকে বিনামূল্যে আইনি সুরক্ষা প্রদান করবেন।' : 'Our pro-bono litigation panel provides direct legal defense.'}
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenLegalAid();
              }}
              className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{language === 'bn' ? 'আইনি সহায়তা চান' : 'Request Legal Aid'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
