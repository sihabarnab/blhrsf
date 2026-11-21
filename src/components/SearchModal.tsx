import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  X, 
  Search, 
  MapPin, 
  Clock, 
  ArrowRight, 
  BookOpen, 
  Shield, 
  Users, 
  Gavel, 
  Building2, 
  FileText,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { Article, Publication, Language, CommitteeMember } from '../types';
import { translations } from '../data/translations';
import { centralCommitteeMembers } from '../data/committee';
import { branchOffices, divisionalPanelLawyers } from '../data/lawyersAndBranches';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  articles: Article[];
  publications: Publication[];
  onSelectArticle: (article: Article) => void;
  onOpenCommittee?: () => void;
  onOpenBranches?: () => void;
  onOpenPublications?: () => void;
}

// Bengali district & division transliteration map for search normalization
const locationTranslations: Record<string, string> = {
  'dhaka': 'ঢাকা',
  'ঢাকা': 'dhaka',
  'chattogram': 'চট্টগ্রাম',
  'চট্টগ্রাম': 'chattogram',
  'chittagong': 'চট্টগ্রাম',
  'rajshahi': 'রাজশাহী',
  'রাজশাহী': 'rajshahi',
  'khulna': 'খুলনা',
  'খুলনা': 'khulna',
  'barishal': 'বরিশাল',
  'বরিশাল': 'barishal',
  'sylhet': 'সিলেট',
  'সিলেট': 'sylhet',
  'rangpur': 'রংপুর',
  'রংপুর': 'rangpur',
  'mymensingh': 'ময়মনসিংহ',
  'ময়মনসিংহ': 'mymensingh',
  'coxs bazar': 'কক্সবাজার',
  'cox\'s bazar': 'কক্সবাজার',
  'কক্সবাজার': 'coxs bazar',
  'gazipur': 'গাজীপুর',
  'গাজীপুর': 'gazipur',
  'narayanganj': 'নারায়ণগঞ্জ',
  'নারায়ণগঞ্জ': 'narayanganj',
  'comilla': 'কুমিল্লা',
  'কুমিল্লা': 'comilla',
  'bogura': 'বগুড়া',
  'বগুড়া': 'bogura',
};

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  language,
  articles = [],
  publications = [],
  onSelectArticle,
  onOpenCommittee,
  onOpenBranches,
  onOpenPublications
}) => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'articles' | 'committee' | 'branches' | 'publications'>('all');
  const [selectedMember, setSelectedMember] = useState<CommitteeMember | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Safe input focus when modal opens - avoids iframe autofocus SecurityErrors
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        try {
          inputRef.current?.focus();
        } catch (err) {
          // Ignore focus errors in restricted iframes
        }
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setQuery('');
      setSelectedMember(null);
    }
  }, [isOpen]);

  // Keyboard shortcut: Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const t = translations[language] || translations.bn;

  // Search logic
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        articles: [],
        committee: [],
        lawyers: [],
        branches: [],
        publications: [],
        total: 0
      };
    }

    // Check transliterated counterpart (e.g. searching 'ঢাকা' also checks 'dhaka')
    const altQuery = locationTranslations[q] || '';

    // 1. Articles filter
    const matchedArticles = articles.filter(a => {
      try {
        const titleBn = a.title?.bn?.toLowerCase() || '';
        const titleEn = a.title?.en?.toLowerCase() || '';
        const sumBn = a.summary?.bn?.toLowerCase() || '';
        const sumEn = a.summary?.en?.toLowerCase() || '';
        const dist = (a.district || '').toLowerCase();
        const div = (a.division || '').toLowerCase();
        const divNameBn = (t.divisions?.[a.division] || '').toLowerCase();
        const catName = (t.categories?.[a.category] || '').toLowerCase();
        const topicName = (t.topics?.[a.topic] || '').toLowerCase();
        const authorName = (a.author?.name || '').toLowerCase();

        return (
          titleBn.includes(q) ||
          titleEn.includes(q) ||
          sumBn.includes(q) ||
          sumEn.includes(q) ||
          dist.includes(q) ||
          div.includes(q) ||
          divNameBn.includes(q) ||
          catName.includes(q) ||
          topicName.includes(q) ||
          authorName.includes(q) ||
          (altQuery && (dist.includes(altQuery) || div.includes(altQuery) || divNameBn.includes(altQuery)))
        );
      } catch (err) {
        return false;
      }
    });

    // 2. Executive Committee filter
    const matchedCommittee = centralCommitteeMembers.filter(m => {
      try {
        const nameBn = m.name?.bn?.toLowerCase() || '';
        const nameEn = m.name?.en?.toLowerCase() || '';
        const desBn = m.designation?.bn?.toLowerCase() || '';
        const desEn = m.designation?.en?.toLowerCase() || '';

        return (
          nameBn.includes(q) ||
          nameEn.includes(q) ||
          desBn.includes(q) ||
          desEn.includes(q)
        );
      } catch (err) {
        return false;
      }
    });

    // 3. Panel Lawyers filter
    const matchedLawyers = divisionalPanelLawyers.filter(lawyer => {
      try {
        const name = (lawyer.name || '').toLowerCase();
        const dist = (lawyer.district || '').toLowerCase();
        const court = (lawyer.court || '').toLowerCase();
        const chamberBn = (lawyer.chamber?.bn || '').toLowerCase();
        const chamberEn = (lawyer.chamber?.en || '').toLowerCase();
        const specBn = (lawyer.specialization?.bn || '').toLowerCase();
        const specEn = (lawyer.specialization?.en || '').toLowerCase();
        const div = (lawyer.division || '').toLowerCase();

        return (
          name.includes(q) ||
          dist.includes(q) ||
          court.includes(q) ||
          chamberBn.includes(q) ||
          chamberEn.includes(q) ||
          specBn.includes(q) ||
          specEn.includes(q) ||
          div.includes(q) ||
          Boolean(altQuery && (dist.includes(altQuery) || div.includes(altQuery)))
        );
      } catch (err) {
        return false;
      }
    });

    // 4. Branch Offices filter
    const matchedBranches = branchOffices.filter(branch => {
      try {
        const dist = (branch.district || '').toLowerCase();
        const nameBn = (branch.name?.bn || '').toLowerCase();
        const nameEn = (branch.name?.en || '').toLowerCase();
        const coordName = (branch.coordinator?.name || '').toLowerCase();
        const lead = (branch.leadAdvocate || '').toLowerCase();
        const addrBn = (branch.address?.bn || '').toLowerCase();
        const addrEn = (branch.address?.en || '').toLowerCase();
        const div = (branch.division || '').toLowerCase();

        return (
          dist.includes(q) ||
          nameBn.includes(q) ||
          nameEn.includes(q) ||
          coordName.includes(q) ||
          lead.includes(q) ||
          addrBn.includes(q) ||
          addrEn.includes(q) ||
          div.includes(q) ||
          Boolean(altQuery && (dist.includes(altQuery) || div.includes(altQuery)))
        );
      } catch (err) {
        return false;
      }
    });

    // 5. Publications filter
    const matchedPubs = publications.filter(p => {
      try {
        const titleBn = p.title?.bn?.toLowerCase() || '';
        const titleEn = p.title?.en?.toLowerCase() || '';
        const descBn = p.description?.bn?.toLowerCase() || '';
        const descEn = p.description?.en?.toLowerCase() || '';

        return (
          titleBn.includes(q) ||
          titleEn.includes(q) ||
          descBn.includes(q) ||
          descEn.includes(q)
        );
      } catch (err) {
        return false;
      }
    });

    const total = 
      matchedArticles.length + 
      matchedCommittee.length + 
      matchedLawyers.length + 
      matchedBranches.length + 
      matchedPubs.length;

    return {
      articles: matchedArticles,
      committee: matchedCommittee,
      lawyers: matchedLawyers,
      branches: matchedBranches,
      publications: matchedPubs,
      total
    };
  }, [query, articles, publications, language, t]);

  if (!isOpen) return null;

  const handleArticleClick = (art: Article) => {
    try {
      onSelectArticle(art);
      onClose();
    } catch (err) {
      console.error('Error opening article from search:', err);
    }
  };

  const handleBranchClick = () => {
    onClose();
    if (onOpenBranches) onOpenBranches();
  };

  const handleCommitteeClick = (member?: CommitteeMember) => {
    if (member) {
      setSelectedMember(member);
    } else {
      onClose();
      if (onOpenCommittee) onOpenCommittee();
    }
  };

  const handlePubClick = () => {
    onClose();
    if (onOpenPublications) onOpenPublications();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-4 pt-12 sm:pt-20 bg-black/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden shadow-2xl border border-neutral-200 flex flex-col animate-in fade-in duration-150">
        
        {/* Search Input Bar */}
        <div className="p-4 border-b border-neutral-200 flex items-center gap-3 bg-neutral-50/90">
          <Search className="w-5 h-5 text-[#c8102e] flex-shrink-0" />
          <input 
            ref={inputRef}
            type="text"
            placeholder={
              language === 'bn' 
                ? 'অনুসন্ধান করুন: প্রতিবেদন, জেলা, আইনজীবী, কেন্দ্রীয় কর্মকর্তা বা প্রকাশনা...' 
                : 'Search: investigations, districts, lawyers, committee officials, publications...'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 text-sm bg-transparent border-none focus:outline-none text-neutral-900 placeholder:text-neutral-400 font-medium"
          />
          {query && (
            <button 
              onClick={() => setQuery('')}
              className="text-neutral-400 hover:text-neutral-700 text-xs font-bold px-1.5 py-1 rounded-md hover:bg-neutral-200 transition-colors"
              title="Clear"
            >
              ✕
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-800 rounded-lg hover:bg-neutral-200 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs (Shown when query is typed) */}
        {query.trim() && searchResults.total > 0 && (
          <div className="flex items-center gap-1 px-4 py-2 bg-neutral-100/80 border-b border-neutral-200 overflow-x-auto text-xs scrollbar-none">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeTab === 'all' 
                  ? 'bg-neutral-900 text-white shadow-2xs' 
                  : 'text-neutral-600 hover:bg-white'
              }`}
            >
              {language === 'bn' ? 'সকল' : 'All'} ({searchResults.total})
            </button>

            {searchResults.articles.length > 0 && (
              <button
                onClick={() => setActiveTab('articles')}
                className={`px-3 py-1 rounded-md font-semibold transition-all ${
                  activeTab === 'articles' 
                    ? 'bg-[#c8102e] text-white shadow-2xs' 
                    : 'text-neutral-600 hover:bg-white'
                }`}
              >
                {language === 'bn' ? 'প্রতিবেদন' : 'Reports'} ({searchResults.articles.length})
              </button>
            )}

            {searchResults.committee.length > 0 && (
              <button
                onClick={() => setActiveTab('committee')}
                className={`px-3 py-1 rounded-md font-semibold transition-all ${
                  activeTab === 'committee' 
                    ? 'bg-[#004b87] text-white shadow-2xs' 
                    : 'text-neutral-600 hover:bg-white'
                }`}
              >
                {language === 'bn' ? 'কর্মকর্তাবৃন্দ' : 'Officials'} ({searchResults.committee.length})
              </button>
            )}

            {(searchResults.lawyers.length > 0 || searchResults.branches.length > 0) && (
              <button
                onClick={() => setActiveTab('branches')}
                className={`px-3 py-1 rounded-md font-semibold transition-all ${
                  activeTab === 'branches' 
                    ? 'bg-emerald-700 text-white shadow-2xs' 
                    : 'text-neutral-600 hover:bg-white'
                }`}
              >
                {language === 'bn' ? 'আইনজীবী ও শাখা' : 'Legal Aid & Branches'} ({searchResults.lawyers.length + searchResults.branches.length})
              </button>
            )}

            {searchResults.publications.length > 0 && (
              <button
                onClick={() => setActiveTab('publications')}
                className={`px-3 py-1 rounded-md font-semibold transition-all ${
                  activeTab === 'publications' 
                    ? 'bg-amber-700 text-white shadow-2xs' 
                    : 'text-neutral-600 hover:bg-white'
                }`}
              >
                {language === 'bn' ? 'প্রকাশনা' : 'Publications'} ({searchResults.publications.length})
              </button>
            )}
          </div>
        )}

        {/* Results Area */}
        <div className="p-4 overflow-y-auto max-h-[62vh] space-y-5">
          {!query.trim() ? (
            <div className="text-center py-10 text-neutral-500 text-xs space-y-3">
              <Shield className="w-10 h-10 mx-auto text-neutral-300" />
              <p className="font-semibold text-neutral-700 text-sm">
                {language === 'bn' 
                  ? 'কীওয়ার্ড লিখে অনুসন্ধান করুন' 
                  : 'Type keywords to search portal'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-md mx-auto pt-2">
                <span className="text-[11px] text-neutral-400 mr-1">
                  {language === 'bn' ? 'জনপ্রিয় অনুসন্ধান:' : 'Quick tags:'}
                </span>
                {['ঢাকা', 'জামিন', 'সাইবার আইন', 'ড. শাহরিয়ার', 'নারী নির্যাতন', 'সিলেট শাখা', 'কক্সবাজার'].map(tag => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="text-[11px] bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-2.5 py-1 rounded-full border border-neutral-200 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : searchResults.total === 0 ? (
            <div className="text-center py-12 text-neutral-500 text-xs space-y-2">
              <p className="font-bold text-neutral-800 text-sm">
                {language === 'bn' ? 'কোনো ফলাফল পাওয়া যায়নি' : 'No results found'}
              </p>
              <p className="text-neutral-500 max-w-sm mx-auto">
                {language === 'bn' 
                  ? `"${query}" এর সাথে মিলে এমন কোনো প্রতিবেদন, কর্মকর্তা বা শাখা পাওয়া যায়নি। অনুগ্রহ করে বানান যাচাই করুন।` 
                  : `No records matching "${query}". Please check spelling or try other keywords.`}
              </p>
            </div>
          ) : (
            <div className="space-y-6">

              {/* 1. ARTICLES & INVESTIGATIONS */}
              {(activeTab === 'all' || activeTab === 'articles') && searchResults.articles.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-800 border-b border-neutral-200 pb-1.5">
                    <span className="flex items-center gap-1.5 text-[#c8102e] uppercase tracking-wider text-[11px]">
                      <FileText className="w-3.5 h-3.5" />
                      {language === 'bn' ? 'অনুসন্ধানী প্রতিবেদন ও আইনি নথি' : 'Investigative Reports'} ({searchResults.articles.length})
                    </span>
                  </div>

                  <div className="space-y-2">
                    {searchResults.articles.map(art => (
                      <div
                        key={art.id}
                        onClick={() => handleArticleClick(art)}
                        className="p-3.5 rounded-xl bg-neutral-50/70 hover:bg-neutral-100 border border-neutral-200 hover:border-neutral-300 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-2 text-[10px] text-neutral-500 mb-1">
                          <span className="font-bold text-[#c8102e] uppercase px-1.5 py-0.5 bg-red-50 rounded">
                            {t.categories?.[art.category] || art.category}
                          </span>
                          <span>•</span>
                          <span className="font-semibold text-neutral-700">
                            {art.district ? `${art.district}, ` : ''}{t.divisions?.[art.division] || art.division}
                          </span>
                          <span>•</span>
                          <span>{art.date}</span>
                        </div>

                        <h4 className="text-xs sm:text-sm font-bold text-neutral-900 group-hover:text-[#c8102e] transition-colors leading-snug line-clamp-2">
                          {art.title?.[language] || art.title?.bn || art.title?.en}
                        </h4>

                        <p className="text-[11px] text-neutral-600 line-clamp-2 mt-1 leading-relaxed">
                          {art.summary?.[language] || art.summary?.bn || art.summary?.en}
                        </p>

                        <div className="mt-2 flex items-center justify-between text-[10px] text-neutral-500 pt-2 border-t border-neutral-200/60">
                          <span>{art.author?.name}</span>
                          <span className="text-[#c8102e] font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                            <span>{language === 'bn' ? 'সম্পূর্ণ প্রতিবেদন পড়ুন' : 'Read Full Report'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. CENTRAL COMMITTEE OFFICIALS */}
              {(activeTab === 'all' || activeTab === 'committee') && searchResults.committee.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-800 border-b border-neutral-200 pb-1.5">
                    <span className="flex items-center gap-1.5 text-[#004b87] uppercase tracking-wider text-[11px]">
                      <Users className="w-3.5 h-3.5" />
                      {language === 'bn' ? 'কেন্দ্রীয় কার্যনির্বাহী কমিটি' : 'Executive Committee Members'} ({searchResults.committee.length})
                    </span>
                    {onOpenCommittee && (
                      <button
                        onClick={() => handleCommitteeClick()}
                        className="text-[11px] text-[#004b87] hover:underline font-semibold flex items-center gap-1"
                      >
                        <span>{language === 'bn' ? 'সম্পূর্ণ কমিটি' : 'View Full List'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {searchResults.committee.map(member => (
                      <div
                        key={member.id}
                        onClick={() => handleCommitteeClick(member)}
                        className="p-3 rounded-xl bg-blue-50/40 hover:bg-blue-50 border border-blue-100 hover:border-blue-300 transition-all cursor-pointer flex items-center gap-3"
                      >
                        <div className="w-10 h-10 rounded-lg bg-neutral-900 text-amber-400 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {member.name?.[language]?.substring(0, 2) || 'BL'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h5 className="font-bold text-xs text-neutral-900 truncate">
                            {member.name?.[language] || member.name?.bn}
                          </h5>
                          <p className="text-[11px] text-[#004b87] font-semibold truncate">
                            {member.designation?.[language] || member.designation?.bn}
                          </p>
                          <span className="text-[10px] text-neutral-400">
                            ID: BLHRSF-CEC-{member.rank}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. LEGAL AID LAWYERS & DISTRICT BRANCHES */}
              {(activeTab === 'all' || activeTab === 'branches') && (searchResults.lawyers.length > 0 || searchResults.branches.length > 0) && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-800 border-b border-neutral-200 pb-1.5">
                    <span className="flex items-center gap-1.5 text-emerald-800 uppercase tracking-wider text-[11px]">
                      <Gavel className="w-3.5 h-3.5" />
                      {language === 'bn' ? 'প্যানেল আইনজীবী ও জেলা শাখা' : 'Panel Lawyers & Branch Offices'} ({searchResults.lawyers.length + searchResults.branches.length})
                    </span>
                    {onOpenBranches && (
                      <button
                        onClick={handleBranchClick}
                        className="text-[11px] text-emerald-700 hover:underline font-semibold flex items-center gap-1"
                      >
                        <span>{language === 'bn' ? 'শাখা ডিরেক্টরি খুলুন' : 'Open Directory'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* Lawyers */}
                    {searchResults.lawyers.map(lawyer => (
                      <div
                        key={lawyer.id}
                        onClick={handleBranchClick}
                        className="p-3 rounded-xl bg-emerald-50/40 hover:bg-emerald-50 border border-emerald-100 hover:border-emerald-300 transition-all cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase px-1.5 py-0.2 bg-white rounded border border-emerald-200">
                            {language === 'bn' ? 'প্যানেল আইনজীবী' : 'Panel Advocate'}
                          </span>
                          <span className="text-[10px] text-neutral-500 font-medium">
                            {lawyer.district}
                          </span>
                        </div>
                        <h5 className="font-bold text-xs text-neutral-900">
                          {lawyer.name}
                        </h5>
                        <p className="text-[11px] text-neutral-600">
                          {lawyer.court}
                        </p>
                        <p className="text-[11px] text-neutral-500 line-clamp-1">
                          {lawyer.specialization?.[language] || lawyer.specialization?.bn}
                        </p>
                        <p className="text-[10px] text-neutral-400">
                          {lawyer.chamber?.[language] || lawyer.chamber?.bn}
                        </p>
                      </div>
                    ))}

                    {/* Branches */}
                    {searchResults.branches.map(branch => (
                      <div
                        key={branch.id}
                        onClick={handleBranchClick}
                        className="p-3 rounded-xl bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 transition-all cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-neutral-700 uppercase px-1.5 py-0.2 bg-white rounded border border-neutral-300">
                            {language === 'bn' ? 'জেলা শাখা অফিস' : 'District Branch'}
                          </span>
                          <span className="text-[10px] text-neutral-500 font-medium">
                            {branch.division}
                          </span>
                        </div>
                        <h5 className="font-bold text-xs text-neutral-900">
                          {branch.name?.[language] || branch.name?.bn || branch.district}
                        </h5>
                        <p className="text-[11px] text-neutral-600 line-clamp-1">
                          {branch.address?.[language] || branch.address?.bn}
                        </p>
                        <p className="text-[11px] text-neutral-700 font-medium">
                          {language === 'bn' ? 'সমন্বয়ক: ' : 'Coordinator: '}{branch.coordinator?.name} ({branch.hotline})
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. PUBLICATIONS */}
              {(activeTab === 'all' || activeTab === 'publications') && searchResults.publications.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-800 border-b border-neutral-200 pb-1.5">
                    <span className="flex items-center gap-1.5 text-amber-800 uppercase tracking-wider text-[11px]">
                      <BookOpen className="w-3.5 h-3.5" />
                      {language === 'bn' ? 'প্রকাশনা ও হ্যান্ডবুক' : 'Publications & Handbooks'} ({searchResults.publications.length})
                    </span>
                    {onOpenPublications && (
                      <button
                        onClick={handlePubClick}
                        className="text-[11px] text-amber-700 hover:underline font-semibold flex items-center gap-1"
                      >
                        <span>{language === 'bn' ? 'সকল প্রকাশনা' : 'All Publications'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {searchResults.publications.map(pub => (
                      <div
                        key={pub.id}
                        onClick={handlePubClick}
                        className="p-3.5 rounded-xl bg-amber-50/40 hover:bg-amber-50 border border-amber-200/80 transition-all cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10px] text-amber-900">
                          <span className="font-bold uppercase">PDF • {pub.fileSize || '3.2 MB'} • {pub.pages} {language === 'bn' ? 'পৃষ্ঠা' : 'Pages'}</span>
                          <span>{pub.year}</span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-neutral-900">
                          {pub.title?.[language] || pub.title?.bn || pub.title?.en}
                        </h4>
                        <p className="text-[11px] text-neutral-600 line-clamp-2">
                          {pub.description?.[language] || pub.description?.bn || pub.description?.en}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

        {/* Footer info in Search Modal */}
        <div className="p-3 bg-neutral-100 border-t border-neutral-200 flex items-center justify-between text-[11px] text-neutral-500">
          <span>
            {language === 'bn' ? 'বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন' : 'BLHRSF Official Portal Search'}
          </span>
          <span className="font-mono text-[10px]">
            ESC to close
          </span>
        </div>
      </div>

      {/* Mini Profile Modal if a Committee Member was clicked inside search */}
      {selectedMember && (
        <div 
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80"
          onClick={() => setSelectedMember(null)}
        >
          <div 
            className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-neutral-200 space-y-4 animate-in fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                {language === 'bn' ? 'কর্মকর্তার প্রোফাইল' : 'Officer Profile'}
              </span>
              <button 
                onClick={() => setSelectedMember(null)}
                className="p-1 text-neutral-400 hover:text-neutral-900 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-neutral-900 text-amber-400 font-black text-xl mx-auto flex items-center justify-center shadow-md">
                {selectedMember.name?.[language]?.substring(0, 2) || 'BL'}
              </div>
              <h4 className="font-bold text-sm text-neutral-900">
                {selectedMember.name?.[language] || selectedMember.name?.bn}
              </h4>
              <p className="text-xs font-bold text-[#c8102e]">
                {selectedMember.designation?.[language] || selectedMember.designation?.bn}
              </p>
              <p className="text-[11px] text-neutral-500 font-mono">
                Official Rank #{selectedMember.rank} • BLHRSF CEC
              </p>
            </div>

            <button
              onClick={() => {
                setSelectedMember(null);
                onClose();
                if (onOpenCommittee) onOpenCommittee();
              }}
              className="w-full py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-bold transition-colors"
            >
              {language === 'bn' ? 'পূর্ণাঙ্গ কমিটিতে দেখুন' : 'View in Full Organogram'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
