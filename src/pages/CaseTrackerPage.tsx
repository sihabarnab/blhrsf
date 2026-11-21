import React, { useState, useEffect } from 'react';
import { 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Scale, 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  FileText, 
  Gavel, 
  ShieldCheck, 
  Home, 
  ChevronRight, 
  ArrowLeft,
  ExternalLink,
  Printer
} from 'lucide-react';
import { Language, LegalAidCase } from '../types';
import { sampleLegalAidCases } from '../data/lawyersAndBranches';
import { getCaseByTrackingIdFromFirebase } from '../lib/firebase';
import { generateDocumentPdf, triggerPrintWithPdfFallback } from '../utils/pdfHelpers';

interface CaseTrackerPageProps {
  language: Language;
  onNavigate: (route: string) => void;
  cases?: LegalAidCase[];
  initialTrackingId?: string;
}

export const CaseTrackerPage: React.FC<CaseTrackerPageProps> = ({
  language,
  onNavigate,
  cases = sampleLegalAidCases,
  initialTrackingId
}) => {
  const [searchInput, setSearchInput] = useState(initialTrackingId || '');
  const [searchedCase, setSearchedCase] = useState<LegalAidCase | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (initialTrackingId) {
      handleSearch(initialTrackingId);
    }
  }, [initialTrackingId]);

  const handleSearch = async (targetId?: string) => {
    const idToFind = (targetId || searchInput).trim().toUpperCase();
    if (!idToFind) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      // 1. Try Firestore First
      const remoteCase = await getCaseByTrackingIdFromFirebase(idToFind);
      if (remoteCase) {
        setSearchedCase(remoteCase);
        setIsSearching(false);
        return;
      }

      // 2. Fallback to Local Cases Pool
      const found = cases.find(c => c.trackingId.toUpperCase() === idToFind);
      setSearchedCase(found || null);
    } catch (err) {
      console.warn('Error fetching case:', err);
      const found = cases.find(c => c.trackingId.toUpperCase() === idToFind);
      setSearchedCase(found || null);
    } finally {
      setIsSearching(false);
    }
  };

  const getStatusStep = (status: LegalAidCase['status']) => {
    switch (status) {
      case 'Received': return 1;
      case 'Under Review': return 2;
      case 'Lawyer Assigned': return 3;
      case 'Court Filing / Salish': return 4;
      case 'Resolved': return 5;
      default: return 1;
    }
  };

  const currentStep = searchedCase ? getStatusStep(searchedCase.status) : 0;

  const steps = [
    { title: 'আবেদন গ্রহণ', en: 'Received' },
    { title: 'প্রাথমিক পর্যালোচনা', en: 'Under Review' },
    { title: 'আইনজীবী নিয়োগ', en: 'Lawyer Assigned' },
    { title: 'আদালতে বিচারাধীন / সালিশ', en: 'Court Filing' },
    { title: 'সফল নিষ্পত্তি', en: 'Resolved' },
  ];

  return (
    <div className="bg-[#fcfcfd] min-h-screen pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-neutral-500">
            <button 
              onClick={() => onNavigate('/')} 
              className="hover:text-neutral-900 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>হোম</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
            <span className="text-neutral-900 font-semibold">মামলা অনুসন্ধান ও পাবলিক ট্র্যাকিং</span>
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
        <div className="max-w-5xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/10 text-neutral-300 text-xs font-semibold border border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>রিয়েল-টাইম পাবলিক আইনি ট্র্যাকিং সিস্টেম</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-editorial">
            মামলার লাইভ অগ্রগতি ও শুনানি অনুসন্ধান
          </h1>
          <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
            আপনার আবেদন বা মামলার ট্র্যাকিং নম্বর (যেমন: <code className="bg-neutral-800 text-white px-1.5 py-0.5 rounded font-mono">BLHRSF-2026-DHK-001</code>) প্রদান করে বর্তমান অবস্থা, নিযুক্ত প্যানেল আইনজীবী ও আদালতের পরবর্তী শুনানির তারিখ জানুন।
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        
        {/* Search Box */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-4">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-neutral-400 absolute left-4 top-3.5" />
              <input 
                type="text" 
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="আপনার ট্র্যাকিং নম্বর লিখুন (যেমন: BLHRSF-2026-DHK-001)"
                className="w-full pl-12 pr-4 py-3 text-sm border-2 border-neutral-300 rounded-xl focus:outline-none focus:border-neutral-900 font-mono uppercase"
              />
            </div>

            <button
              type="submit"
              disabled={isSearching}
              className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-8 py-3 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {isSearching ? 'অনুসন্ধান হচ্ছে...' : 'কেস স্ট্যাটাস খুঁজুন'}
            </button>
          </form>

          {/* Quick Click Demo IDs */}
          <div className="text-xs text-neutral-500 flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-100">
            <span>দ্রুত যাচাইয়ের জন্য ক্লিক করুন:</span>
            {['BLHRSF-2026-DHK-001', 'BLHRSF-2026-CTG-002', 'BLHRSF-2026-BAR-005'].map((demoId) => (
              <button
                key={demoId}
                type="button"
                onClick={() => {
                  setSearchInput(demoId);
                  handleSearch(demoId);
                }}
                className="font-mono text-neutral-800 bg-neutral-100 hover:bg-neutral-200 px-2 py-1 rounded text-[11px] font-semibold border border-neutral-200 transition-colors cursor-pointer"
              >
                {demoId}
              </button>
            ))}
          </div>
        </div>

        {/* Search Results Display */}
        {hasSearched && (
          searchedCase ? (
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-8 animate-in fade-in">
              
              {/* Dossier Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-neutral-900 bg-neutral-100 px-2.5 py-1 rounded border border-neutral-300">
                      {searchedCase.trackingId}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {searchedCase.status}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-neutral-900 mt-2">
                    আইনি সহায়তা নথি — {searchedCase.district} জেলা
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    triggerPrintWithPdfFallback(() =>
                      generateDocumentPdf({
                        fileName: `Case-${searchedCase.trackingId}.pdf`,
                        headerSubtitle: 'BLHRSF Online Case Tracking & Legal Dossier',
                        title: `আইনি সহায়তা নথি — ${searchedCase.trackingId}`,
                        metaRows: [
                          ['ট্র্যাকিং নম্বর:', searchedCase.trackingId],
                          ['বর্তমান অবস্থা:', searchedCase.status],
                          ['আবেদনকারী / ভিকটিম:', searchedCase.victimName],
                          ['জেলা ও অধিক্ষেত্র:', `${searchedCase.district}, ${searchedCase.division}`],
                          ['নিযুক্ত প্যানেল আইনজীবী:', searchedCase.assignedAdvocate || 'প্রক্রিয়াধীন'],
                          ['আদালত / পর্যায়:', searchedCase.courtName || `${searchedCase.district} জেলা আদালত`],
                          ['পরবর্তী পদক্ষেপ / শুনানি:', searchedCase.nextUpdate || 'শীঘ্রই হালনাগাদ করা হবে'],
                        ],
                        sections: [
                          {
                            heading: 'মামলার সারসংক্ষেপ ও অগ্রগতি রিপোর্ট',
                            lines: [
                              searchedCase.incidentDescription ||
                                'ফাউন্ডেশনের লিগ্যাল এইড প্যানেল আইনজীবী কর্তৃক আইনি পর্যালোচনা ও সংশ্লিষ্ট আদালতে প্রতিনিধিত্ব চলমান রয়েছে।',
                            ],
                          },
                        ],
                      })
                    );
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 px-3.5 py-2 rounded-lg border border-neutral-300 self-start sm:self-auto cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>কেস রসিদ প্রিন্ট / PDF</span>
                </button>
              </div>

              {/* Progress Stepper */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                  মামলা নিষ্পত্তির ধারাবাহিক অগ্রগতি:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  {steps.map((st, idx) => {
                    const stepNum = idx + 1;
                    const isDone = currentStep >= stepNum;
                    const isCurrent = currentStep === stepNum;

                    return (
                      <div 
                        key={idx}
                        className={`p-3 rounded-xl border text-xs transition-all ${
                          isCurrent 
                            ? 'bg-neutral-900 text-white border-neutral-900 shadow' 
                            : isDone
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                            : 'bg-neutral-50 border-neutral-200 text-neutral-400'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold mb-1">
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                          )}
                          <span>ধাপ {stepNum}</span>
                        </div>
                        <div className="font-semibold text-xs leading-snug">{st.title}</div>
                        <div className="text-[10px] opacity-75">{st.en}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dossier Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 space-y-1">
                  <span className="text-neutral-500 font-medium">আবেদনকারী / ভিকটিম:</span>
                  <p className="font-bold text-neutral-900 text-sm">{searchedCase.victimName}</p>
                </div>

                <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 space-y-1">
                  <span className="text-neutral-500 font-medium">নিযুক্ত প্যানেল আইনজীবী:</span>
                  <p className="font-bold text-neutral-900 text-sm flex items-center gap-1.5">
                    <Gavel className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>{searchedCase.assignedAdvocate || 'প্রক্রিয়াধীন'}</span>
                  </p>
                </div>

                <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 space-y-1">
                  <span className="text-neutral-500 font-medium">আদালত ও বিচারিক পর্যায়:</span>
                  <p className="font-bold text-neutral-900">{searchedCase.courtName || `${searchedCase.district} জেলা আদালত`}</p>
                </div>

                <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 space-y-1">
                  <span className="text-neutral-500 font-medium">আবেদনের তারিখ:</span>
                  <p className="font-semibold text-neutral-900 font-mono">
                    {new Date(searchedCase.submittedAt).toLocaleDateString('bn-BD')}
                  </p>
                </div>

                <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 space-y-1">
                  <span className="text-neutral-500 font-medium">জেলা ও অধিক্ষেত্র:</span>
                  <p className="font-semibold text-neutral-900">{searchedCase.district}, {searchedCase.division}</p>
                </div>

                <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 space-y-1">
                  <span className="text-neutral-500 font-medium">পরবর্তী শুনানি / পদক্ষেপ:</span>
                  <p className="font-bold text-red-700">{searchedCase.nextUpdate || 'শীঘ্রই হালনাগাদ করা হবে'}</p>
                </div>
              </div>

              {/* Public Case Synopsis */}
              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-2">
                <span className="text-xs font-bold text-neutral-800 block">
                  মামলার সারসংক্ষেপ ও অগ্রগতি রিপোর্ট:
                </span>
                <p className="text-xs text-neutral-700 leading-relaxed">
                  {searchedCase.incidentDescription || 'ফাউন্ডেশনের লিগ্যাল এইড প্যানেল আইনজীবী কর্তৃক আইনি পর্যালোচনা ও সংশ্লিষ্ট আদালতে প্রতিনিধিত্ব চলমান রয়েছে।'}
                </p>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
              <h3 className="text-base font-bold text-neutral-900">
                কোনো রেকর্ড খুঁজে পাওয়া যায়নি
              </h3>
              <p className="text-xs text-neutral-600 max-w-md mx-auto">
                "{searchInput}" ট্র্যাকিং নম্বরটি দিয়ে ডাটাবেসে কোনো রেকর্ড মেলেনি। বানান বা নম্বরটি পুনরায় পরীক্ষা করুন।
              </p>
              <div className="pt-2">
                <button
                  onClick={() => onNavigate('/legal-aid')}
                  className="bg-neutral-900 text-white px-5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  নতুন আইনি সহায়তা আবেদন করুন
                </button>
              </div>
            </div>
          )
        )}

      </div>
    </div>
  );
};
