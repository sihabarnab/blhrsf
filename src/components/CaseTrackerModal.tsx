import React, { useState, useEffect } from 'react';
import { 
  X, 
  Search, 
  BookmarkCheck, 
  CheckCircle2, 
  Clock, 
  Gavel, 
  Building2, 
  Calendar, 
  User, 
  AlertCircle,
  FileCheck,
  RefreshCw
} from 'lucide-react';
import { LegalAidCase, Language } from '../types';
import { translations } from '../data/translations';
import { getCaseByTrackingIdFromFirebase } from '../lib/firebase';

interface CaseTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  cases: LegalAidCase[];
  initialTrackingId?: string;
}

export const CaseTrackerModal: React.FC<CaseTrackerModalProps> = ({
  isOpen,
  onClose,
  language,
  cases,
  initialTrackingId
}) => {
  const [trackingIdInput, setTrackingIdInput] = useState(initialTrackingId || 'BLHRSF-2026-DHK-001');
  const [searchedCase, setSearchedCase] = useState<LegalAidCase | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearchingDb, setIsSearchingDb] = useState(false);

  useEffect(() => {
    if (initialTrackingId && isOpen) {
      setTrackingIdInput(initialTrackingId);
      handleSearch(initialTrackingId);
    }
  }, [initialTrackingId, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const t = translations[language];
  const trk = t.caseTracker;

  const handleSearch = async (idToSearch?: string) => {
    const id = (idToSearch || trackingIdInput).trim().toUpperCase();
    if (!id) return;

    setIsSearchingDb(true);
    setHasSearched(true);

    // 1. Try local cache / live-synced list first
    const found = cases.find(c => c.trackingId.toUpperCase() === id);
    if (found) {
      setSearchedCase(found);
      setIsSearchingDb(false);
      return;
    }

    // 2. Fetch directly from Firestore /cases collection
    try {
      const remoteCase = await getCaseByTrackingIdFromFirebase(id);
      setSearchedCase(remoteCase || null);
    } catch (err) {
      console.warn('Error querying Firestore for case:', err);
      setSearchedCase(null);
    } finally {
      setIsSearchingDb(false);
    }
  };

  const getStatusBadge = (status: LegalAidCase['status']) => {
    switch (status) {
      case 'Received':
        return <span className="bg-blue-100 text-blue-800 font-bold px-2.5 py-1 rounded text-xs">গৃহীত (Received)</span>;
      case 'Under Review':
        return <span className="bg-amber-100 text-amber-900 font-bold px-2.5 py-1 rounded text-xs">পর্যালোচনাধীন (Under Review)</span>;
      case 'Lawyer Assigned':
        return <span className="bg-indigo-100 text-indigo-900 font-bold px-2.5 py-1 rounded text-xs">আইনজীবী নিয়োগকৃত (Lawyer Assigned)</span>;
      case 'Court Filing / Salish':
        return <span className="bg-purple-100 text-purple-900 font-bold px-2.5 py-1 rounded text-xs">আদালত / সালিশ প্রক্রিয়াধীন (In Court / Salish)</span>;
      case 'Resolved':
        return <span className="bg-emerald-100 text-emerald-900 font-bold px-2.5 py-1 rounded text-xs">নিষ্পত্তিকৃত (Resolved)</span>;
      default:
        return null;
    }
  };

  const sampleCodes = [
    'BLHRSF-2026-DHK-001',
    'BLHRSF-2026-CTG-002',
    'BLHRSF-2026-SYL-003',
    'BLHRSF-2026-RAJ-004',
    'BLHRSF-2026-BAR-005'
  ];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200">
        {/* Header */}
        <div className="p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-900 text-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500 text-neutral-950">
              <BookmarkCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold font-editorial">
                  {trk.title}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-emerald-400 border border-neutral-700">
                  FIRESTORE SYNC
                </span>
              </div>
              <p className="text-xs text-neutral-300">
                {trk.subtitle}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Search Box */}
          <div className="space-y-3 bg-neutral-50 p-4 rounded-xl border border-neutral-200">
            <label className="block text-xs font-bold text-neutral-800">
              {trk.inputLabel}
            </label>
            <div className="flex gap-2">
              <input 
                type="text"
                value={trackingIdInput}
                onChange={(e) => setTrackingIdInput(e.target.value)}
                placeholder="BLHRSF-2026-..."
                className="flex-1 text-sm font-mono p-2.5 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-[#c8102e] uppercase font-bold text-neutral-900"
              />
              <button
                onClick={() => handleSearch()}
                disabled={isSearchingDb}
                className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSearchingDb ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                <span>{isSearchingDb ? 'খোঁজা হচ্ছে...' : trk.searchBtn}</span>
              </button>
            </div>

            {/* Sample IDs */}
            <div className="pt-2 border-t border-neutral-200/60 flex items-center gap-2 flex-wrap text-xs text-neutral-500">
              <span className="font-semibold text-neutral-700">{trk.sampleIds}</span>
              {sampleCodes.map(code => (
                <button
                  key={code}
                  onClick={() => {
                    setTrackingIdInput(code);
                    handleSearch(code);
                  }}
                  className="font-mono text-[11px] font-semibold bg-white border border-neutral-300 text-neutral-800 px-2 py-0.5 rounded hover:bg-neutral-100 hover:text-[#c8102e] transition-colors cursor-pointer"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          {/* Search Result */}
          {hasSearched && (
            searchedCase ? (
              <div className="space-y-4 border border-neutral-200 rounded-xl p-5 bg-white shadow-2xs animate-in fade-in duration-200">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100">
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">
                      {language === 'bn' ? 'রেফারেন্স কোড' : 'Tracking Reference'}
                    </span>
                    <span className="text-base font-mono font-bold text-[#c8102e]">
                      {searchedCase.trackingId}
                    </span>
                  </div>
                  <div>
                    {getStatusBadge(searchedCase.status)}
                  </div>
                </div>

                {/* Progress Visual Tracker */}
                <div className="py-2">
                  <div className="grid grid-cols-4 gap-1 text-center text-[10px] font-bold">
                    <div className={`p-2 rounded ${searchedCase.status !== 'Received' ? 'bg-emerald-100 text-emerald-900' : 'bg-neutral-200 text-neutral-800'}`}>
                      1. {language === 'bn' ? 'আবেদন গ্রহণ' : 'Received'}
                    </div>
                    <div className={`p-2 rounded ${searchedCase.status === 'Lawyer Assigned' || searchedCase.status === 'Court Filing / Salish' || searchedCase.status === 'Resolved' ? 'bg-emerald-100 text-emerald-900' : 'bg-neutral-100 text-neutral-400'}`}>
                      2. {language === 'bn' ? 'আইনজীবী নিয়োগ' : 'Counsel Assigned'}
                    </div>
                    <div className={`p-2 rounded ${searchedCase.status === 'Court Filing / Salish' || searchedCase.status === 'Resolved' ? 'bg-emerald-100 text-emerald-900' : 'bg-neutral-100 text-neutral-400'}`}>
                      3. {language === 'bn' ? 'আদালত / শুনানী' : 'Court Hearing'}
                    </div>
                    <div className={`p-2 rounded ${searchedCase.status === 'Resolved' ? 'bg-emerald-100 text-emerald-900' : 'bg-neutral-100 text-neutral-400'}`}>
                      4. {language === 'bn' ? 'রায় / নিষ্পত্তি' : 'Disposed / Bail'}
                    </div>
                  </div>
                </div>

                {/* Detailed Information Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100 space-y-1">
                    <span className="text-neutral-500 font-medium flex items-center gap-1">
                      <User className="w-3.5 h-3.5" />
                      {language === 'bn' ? 'ভুক্তভোগী / আবেদনকারী:' : 'Victim / Complainant:'}
                    </span>
                    <p className="font-bold text-neutral-900">
                      {searchedCase.victimName}
                    </p>
                  </div>

                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100 space-y-1">
                    <span className="text-neutral-500 font-medium flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {trk.district}:
                    </span>
                    <p className="font-bold text-neutral-900">
                      {searchedCase.district} ({searchedCase.courtName || 'আদালত / ট্রাইব্যুনাল'})
                    </p>
                  </div>

                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100 space-y-1">
                    <span className="text-neutral-500 font-medium flex items-center gap-1">
                      <Gavel className="w-3.5 h-3.5 text-amber-600" />
                      {trk.assignedAdvocate}:
                    </span>
                    <p className="font-bold text-neutral-900">
                      {searchedCase.assignedAdvocate || 'বিভাগীয় প্যানেল আইনজীবীর পর্যালোচনাধীন'}
                    </p>
                  </div>

                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100 space-y-1">
                    <span className="text-neutral-500 font-medium flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#c8102e]" />
                      {trk.nextUpdate}:
                    </span>
                    <p className="font-bold text-neutral-900">
                      {searchedCase.nextUpdate || 'আসন্ন'}
                    </p>
                  </div>
                </div>

                {/* Narrative description */}
                <div className="bg-neutral-50 p-3.5 rounded-lg border border-neutral-100 text-xs text-neutral-700">
                  <span className="font-bold text-neutral-900 block mb-1">
                    {language === 'bn' ? 'অভিযোগ ও সর্বশেষ অগ্রগতির বিবরণ:' : 'Incident & Status Summary:'}
                  </span>
                  <p className="italic text-neutral-700 leading-relaxed">
                    "{searchedCase.incidentDescription}"
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center bg-red-50 rounded-xl border border-red-200 space-y-2">
                <AlertCircle className="w-8 h-8 text-[#c8102e] mx-auto" />
                <h4 className="text-sm font-bold text-red-950">
                  {trk.notFound}
                </h4>
                <p className="text-xs text-red-800">
                  {language === 'bn' 
                    ? 'আপনার আবেদনের পর ২৪ ঘণ্টা অতিবাহিত হলে আমাদের হটলাইনে (+৮৮০১৬৭৬৬৭৭৩৮৯, +৮৮০১৯১২৫৪৯৬৮৩) যোগাযোগ করতে পারেন।'
                    : 'If more than 24 hours have passed since submission, contact our direct helpline (+880 1676-677389, +880 1912-549683).'}
                </p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
