import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Search, 
  Calendar, 
  BookOpen, 
  Home, 
  ChevronRight, 
  ArrowLeft,
  ShieldCheck,
  Check
} from 'lucide-react';
import { Language, Publication } from '../types';
import { samplePublications } from '../data/publications';
import { generateDocumentPdf } from '../utils/pdfHelpers';

interface PublicationsPageProps {
  language: Language;
  onNavigate: (route: string) => void;
}

export const PublicationsPage: React.FC<PublicationsPageProps> = ({
  language,
  onNavigate
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const filteredPublications = samplePublications.filter((pub) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      pub.title.bn.toLowerCase().includes(q) ||
      pub.title.en.toLowerCase().includes(q) ||
      pub.subtitle.bn.toLowerCase().includes(q) ||
      pub.description.bn.toLowerCase().includes(q)
    );
  });

  const handleDownload = async (pub: Publication) => {
    setDownloadSuccess(pub.id);
    try {
      await generateDocumentPdf({
        fileName: `BLHRSF-${pub.id}-${pub.year}.pdf`,
        headerSubtitle: 'BLHRSF Research & Policy Publications Archive',
        title: pub.title[language],
        metaRows: [
          [language === 'bn' ? 'উপ-শিরোনাম:' : 'Subtitle:', pub.subtitle[language]],
          [language === 'bn' ? 'প্রকাশের বছর:' : 'Publication Year:', String(pub.year)],
          [language === 'bn' ? 'মূল নথির পরিসর:' : 'Full Archive Scope:', `${pub.pages} Pages • ${pub.fileSize}`],
        ],
        sections: [
          {
            heading: language === 'bn' ? 'গবেষণা ও নীতিগত সারসংক্ষেপ' : 'Research Abstract & Policy Scope',
            lines: [
              pub.description[language],
              language === 'bn'
                ? 'এই নথিটি বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন (BLHRSF)-এর গবেষণা ও পলিসি সেলের অফিসিয়াল প্রকাশনা আর্কাইভ থেকে সংকলিত।'
                : 'Compiled from the official Research & Policy Archive of Bangladesh Legal Aid & Human Rights Services Foundation (BLHRSF).',
            ],
          },
          {
            heading: language === 'bn' ? 'প্রকাশনা সংগ্রহ ও অনুসন্ধান তথ্য' : 'Archive Inquiries',
            lines: [
              language === 'bn'
                ? 'পূর্ণাঙ্গ মুদ্রিত সংস্করণ বা প্রাতিষ্ঠানিক গবেষণার কপির জন্য যোগাযোগ করুন: info@blhrsf.bd | +৮৮০ ১৬৭৬-৬৭৭৩৮৯'
                : 'For full print editions or institutional research requests, contact info@blhrsf.bd or +880 1676-677389.',
            ],
          },
        ],
      });
    } catch (err) {
      console.warn('Publication PDF export error:', err);
    }
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  return (
    <div className="bg-[#fcfcfd] min-h-screen pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-neutral-500">
            <button 
              onClick={() => onNavigate('/')} 
              className="hover:text-neutral-900 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>হোম</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
            <span className="text-neutral-900 font-semibold">প্রকাশনা ও গবেষণা সেল</span>
          </div>

          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1 text-neutral-600 hover:text-neutral-900 font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>হোমে ফিরে যান</span>
          </button>
        </div>
      </div>

      {/* Hero Header */}
      <div className="bg-neutral-900 text-white py-10 px-4 sm:px-6 shadow-sm">
        <div className="max-w-7xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/10 text-neutral-300 text-xs font-semibold border border-white/10">
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            <span>মানবাধিকার গবেষণা ও পলিসি সংস্কার উইং</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-editorial">
            বার্ষিক প্রতিবেদন ও আইনি নির্দেশিকা আর্কাইভ
          </h1>
          <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
            বাংলাদেশের মানবাধিকার পরিস্থিতি, কারাবন্দীদের বিচারিক অধিকার এবং আইনি সহায়তার প্রভাব মূল্যায়ন নিয়ে নিয়মিত প্রকাশিত গবেষণাপত্র ও পুস্তিকা।
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex items-center justify-between">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="শিরোনাম বা বিষয়বস্তু দিয়ে প্রকাশনা খুঁজুন..."
              className="w-full pl-10 pr-4 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>
          <div className="text-xs text-neutral-500 font-semibold hidden sm:block">
            মোট প্রকাশনা: {samplePublications.length}টি
          </div>
        </div>

        {/* Publications Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPublications.map((pub) => (
            <div 
              key={pub.id}
              className="bg-white rounded-xl border border-neutral-200 shadow-xs hover:shadow-md hover:border-neutral-300 transition-all overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-44 overflow-hidden relative group bg-neutral-100">
                  <img 
                    src={pub.coverImage} 
                    alt={pub.title.bn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                  />
                  <div className="absolute top-2.5 right-2.5 bg-neutral-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-1 rounded">
                    {pub.year}
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#c8102e] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                    {pub.fileSize} • {pub.pages} পৃষ্ঠা
                  </span>

                  <h3 className="text-base font-bold text-neutral-900 leading-snug">
                    {pub.title.bn}
                  </h3>
                  <p className="text-xs text-neutral-500 font-medium">
                    {pub.subtitle.bn}
                  </p>

                  <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3 pt-1">
                    {pub.description.bn}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-neutral-100 mt-2">
                <button
                  onClick={() => handleDownload(pub)}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs ${
                    downloadSuccess === pub.id 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-neutral-900 hover:bg-neutral-800 text-white'
                  }`}
                >
                  {downloadSuccess === pub.id ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>ডাউনলোড শুরু হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>পিডিএফ রিপোর্ট ডাউনলোড করুন ({pub.fileSize})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
