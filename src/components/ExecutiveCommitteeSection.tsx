import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  Shield, 
  Scale, 
  Award, 
  CheckCircle, 
  Building, 
  LayoutGrid, 
  Table as TableIcon, 
  Network, 
  ExternalLink,
  ChevronRight,
  Filter,
  UserCheck,
  Printer,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  X,
  QrCode
} from 'lucide-react';
import { Language, CommitteeCategory, CommitteeMember } from '../types';
import { centralCommitteeMembers } from '../data/committee';
import { translations } from '../data/translations';

interface ExecutiveCommitteeSectionProps {
  language: Language;
  onOpenFullModal?: () => void;
  onOpenMemberVerification?: (member: CommitteeMember) => void;
  members?: CommitteeMember[];
  onOpenMembershipApplication?: () => void;
}

export const ExecutiveCommitteeSection: React.FC<ExecutiveCommitteeSectionProps> = ({
  language,
  onOpenFullModal,
  onOpenMemberVerification,
  members,
  onOpenMembershipApplication
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CommitteeCategory | 'all'>('top_leadership');
  const [viewMode, setViewMode] = useState<'cards' | 'table' | 'hierarchy'>('cards');
  const [selectedMember, setSelectedMember] = useState<CommitteeMember | null>(null);

  const t = translations[language];
  const c = t.committee;

  const effectiveMembers = useMemo(() => {
    return (members && members.length > 0 ? members : centralCommitteeMembers).filter(
      (m) => m.status !== 'removed'
    );
  }, [members]);

  // Filtered members
  const filteredMembers = useMemo(() => {
    return effectiveMembers.filter((m) => {
      const matchesCategory = selectedCategory === 'all' || m.category === selectedCategory;
      const query = searchQuery.toLowerCase().trim();
      if (!query) return matchesCategory;

      const nameBn = m.name.bn.toLowerCase();
      const nameEn = m.name.en.toLowerCase();
      const desBn = m.designation.bn.toLowerCase();
      const desEn = m.designation.en.toLowerCase();

      const matchesSearch = 
        nameBn.includes(query) || 
        nameEn.includes(query) || 
        desBn.includes(query) || 
        desEn.includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [effectiveMembers, searchQuery, selectedCategory]);

  const categoriesList: { id: CommitteeCategory | 'all'; label: string; count: number }[] = [
    { id: 'all', label: c.allMembers, count: effectiveMembers.length },
    { 
      id: 'top_leadership', 
      label: language === 'bn' ? 'শীর্ষ নেতৃত্ব' : 'Top Leadership', 
      count: effectiveMembers.filter(m => m.category === 'top_leadership').length 
    },
    { 
      id: 'secretariat', 
      label: language === 'bn' ? 'মহাসচিব ও যুগ্ম মহাসচিব' : 'Secretariat', 
      count: effectiveMembers.filter(m => m.category === 'secretariat').length 
    },
    { 
      id: 'secretaries', 
      label: language === 'bn' ? 'সম্পাদকবৃন্দ' : 'Secretaries', 
      count: effectiveMembers.filter(m => m.category === 'secretaries').length 
    },
    { 
      id: 'executive_members', 
      label: language === 'bn' ? 'নির্বাহী সদস্য' : 'Executive Members', 
      count: effectiveMembers.filter(m => m.category === 'executive_members').length 
    },
  ];

  // Colors & Badges for categories
  const getCategoryBadge = (category: CommitteeCategory, designation: string) => {
    if (designation.includes('চেয়ারম্যান') || designation.includes('Chairman')) {
      return {
        bg: 'bg-amber-100 text-amber-900 border-amber-300',
        ring: 'ring-amber-400',
        label: language === 'bn' ? 'চেয়ারম্যান পরিষদ' : 'Chairman Directorate'
      };
    }
    if (designation.includes('মহাসচিব') || designation.includes('Secretary General')) {
      return {
        bg: 'bg-red-100 text-red-900 border-red-300',
        ring: 'ring-red-400',
        label: language === 'bn' ? 'সাধারণ সচিবালয়' : 'General Secretariat'
      };
    }
    if (category === 'secretaries') {
      return {
        bg: 'bg-blue-100 text-blue-900 border-blue-300',
        ring: 'ring-blue-400',
        label: language === 'bn' ? 'বিষয়ভিত্তিক সম্পাদকীয়' : 'Departmental Wing'
      };
    }
    return {
      bg: 'bg-neutral-100 text-neutral-800 border-neutral-300',
      ring: 'ring-neutral-300',
      label: language === 'bn' ? 'কার্যনির্বাহী পরিষদ' : 'Executive Council'
    };
  };

  // Avatar generator with distinct stylistic gradient palettes
  const getAvatarInitials = (member: CommitteeMember) => {
    const nameStr = member.name[language];
    const parts = nameStr.replace(/^(অ্যাড\.|মোঃ|প্রভাষক|Adv\.|Md\.|Lecturer)\s+/i, '').split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return nameStr.substring(0, 2);
  };

  const getAvatarGradient = (rank: number) => {
    if (rank === 1) return 'from-amber-600 via-amber-700 to-neutral-900 text-white border-2 border-amber-300 shadow-md';
    if (rank === 2 || rank === 3) return 'from-slate-700 via-slate-800 to-neutral-900 text-amber-200 border border-slate-600';
    if (rank === 4) return 'from-[#c8102e] via-red-800 to-neutral-900 text-white border-2 border-red-300 shadow-md';
    if (rank <= 8) return 'from-blue-800 to-slate-900 text-white border border-blue-400/40';
    if (rank <= 21) return 'from-emerald-800 to-slate-900 text-emerald-100 border border-emerald-400/30';
    return 'from-neutral-700 to-neutral-900 text-neutral-200 border border-neutral-600/30';
  };

  return (
    <section id="executive-committee-section" className="py-14 sm:py-20 bg-neutral-50/60 border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-neutral-200">
          <div>
            <div className="inline-flex items-center gap-2 bg-neutral-900 text-amber-400 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase mb-3 shadow-xs">
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'bn' ? 'কেন্দ্রীয় নেতৃত্ব কাঠামো' : 'Central Executive Leadership'}</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-neutral-900 font-editorial tracking-tight">
              {c.title}
            </h2>
            
            <p className="mt-2 text-xs sm:text-sm text-neutral-600 max-w-2xl leading-relaxed">
              {c.subtitle} — {c.officialAuthority}
            </p>
          </div>

          {/* Quick Action Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="bg-white px-3.5 py-1.5 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-700 shadow-xs flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>{c.totalMembers}: <strong>{effectiveMembers.length}</strong></span>
            </div>

            {onOpenMembershipApplication && (
              <button
                onClick={onOpenMembershipApplication}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>{language === 'bn' ? 'সদস্যপদ আবেদন' : 'Apply to Join'}</span>
              </button>
            )}
            
            <div className="hidden sm:flex bg-white px-3.5 py-1.5 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-700 shadow-xs items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#c8102e]" />
              <span className="font-mono text-[11px]">blhrsf.bd</span>
            </div>

            {onOpenFullModal && (
              <button
                onClick={onOpenFullModal}
                className="bg-neutral-900 hover:bg-black text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-sm cursor-pointer"
              >
                <span>{language === 'bn' ? 'পূর্ণাঙ্গ রোস্টার' : 'Full Roster'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Controls: Search, Category Filters, View Switcher */}
        <div className="mt-8 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            {/* Search Input */}
            <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={c.searchPlaceholder}
                className="w-full pl-10 pr-10 py-2.5 bg-white border border-neutral-300 rounded-xl text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#c8102e] focus:border-transparent shadow-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* View Mode Toggle Switcher */}
            <div className="flex items-center bg-white p-1 rounded-xl border border-neutral-300 shadow-xs self-start lg:self-auto">
              <button
                onClick={() => setViewMode('cards')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'cards' 
                    ? 'bg-neutral-900 text-white shadow-xs' 
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{c.viewCards}</span>
              </button>

              <button
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'table' 
                    ? 'bg-neutral-900 text-white shadow-xs' 
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>{c.viewTable}</span>
              </button>

              <button
                onClick={() => setViewMode('hierarchy')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'hierarchy' 
                    ? 'bg-neutral-900 text-white shadow-xs' 
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>{c.viewHierarchy}</span>
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
            {categoriesList.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 border cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#c8102e] text-white border-[#c8102e] shadow-xs'
                    : 'bg-white text-neutral-700 hover:bg-neutral-100 border-neutral-200'
                }`}
              >
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  selectedCategory === cat.id 
                    ? 'bg-white/20 text-white' 
                    : 'bg-neutral-100 text-neutral-600'
                }`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Results Count / Filter state */}
        <div className="mt-4 flex items-center justify-between text-xs text-neutral-500 px-1">
          <span>
            {language === 'bn' 
              ? `প্রদর্শিত হচ্ছে ${filteredMembers.length} জন কার্যনির্বাহী কর্মকর্তা`
              : `Showing ${filteredMembers.length} executive officials`}
            {searchQuery && ` (সন্ধান: "${searchQuery}")`}
          </span>

          <span className="text-[11px] text-neutral-400 hidden sm:inline">
            {c.domainSource}
          </span>
        </div>

        {/* 1. VIEW MODE: CARDS GRID (Hierarchical & Responsive) */}
        {viewMode === 'cards' && (
          <div className="mt-6 space-y-8">
            {filteredMembers.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-neutral-200">
                <Users className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-neutral-800">
                  {language === 'bn' ? 'কোনো সদস্য পাওয়া যায়নি' : 'No committee members found'}
                </h4>
                <p className="text-xs text-neutral-500 mt-1">
                  {language === 'bn' ? 'অনুগ্রহ করে ভিন্ন নাম বা পদবী লিখে চেষ্টা করুন।' : 'Please try searching with a different name or title.'}
                </p>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                  className="mt-4 px-4 py-1.5 text-xs font-semibold text-[#c8102e] bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                >
                  {language === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {filteredMembers.map((member) => {
                  const badge = getCategoryBadge(member.category, member.designation[language]);
                  const isTopRank = member.rank <= 4;

                  return (
                    <div
                      key={member.id}
                      onClick={() => setSelectedMember(member)}
                      className={`group relative bg-white rounded-2xl border transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between p-5 ${
                        member.rank === 1 
                          ? 'border-amber-400/80 ring-2 ring-amber-400/20 bg-gradient-to-b from-amber-50/40 via-white to-white' 
                          : member.rank === 4
                          ? 'border-red-300 ring-2 ring-red-400/15 bg-gradient-to-b from-red-50/30 via-white to-white'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      {/* Top Bar with Sl No and Role Tag */}
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 border border-neutral-200">
                          #{member.rank.toString().padStart(2, '0')}
                        </span>
                        
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </div>

                      {/* Portrait & Profile Info */}
                      <div className="flex items-center gap-3.5 mb-4">
                        <div className={`relative w-14 h-14 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 overflow-hidden bg-gradient-to-br ${getAvatarGradient(member.rank)}`}>
                          <span className="text-white select-none">{getAvatarInitials(member)}</span>
                          {member.avatarUrl ? (
                            <img
                              src={member.avatarUrl}
                              alt={member.name[language]}
                              referrerPolicy="no-referrer"
                              className="absolute inset-0 w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : null}
                          {member.isKeyLeader && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center text-neutral-950 text-[10px] shadow-xs z-10 font-bold">
                              ★
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-neutral-900 group-hover:text-[#c8102e] transition-colors line-clamp-1">
                            {member.name[language]}
                          </h3>
                          <p className="text-xs font-bold text-[#c8102e] mt-0.5 line-clamp-1">
                            {member.designation[language]}
                          </p>
                          <p className="text-[11px] text-neutral-400 mt-0.5">
                            {member.location || 'Dhaka, Bangladesh'}
                          </p>
                        </div>
                      </div>

                      {/* Card Footer action indicator */}
                      <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onOpenMemberVerification) {
                              onOpenMemberVerification(member);
                            } else {
                              setSelectedMember(member);
                            }
                          }}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                          title={language === 'bn' ? 'সদস্যের নিজস্ব QR কোড ও ডিজিটাল ভেরিফিকেশন' : 'Member QR Code & Digital Verification'}
                        >
                          <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{language === 'bn' ? 'QR কোড' : 'QR Code'}</span>
                        </button>

                        <span className="text-[11px] text-neutral-400 group-hover:text-neutral-800 flex items-center gap-0.5 transition-colors">
                          <span>{language === 'bn' ? 'বিস্তারিত' : 'Details'}</span>
                          <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 2. VIEW MODE: OFFICIAL TABLE */}
        {viewMode === 'table' && (
          <div className="mt-6 bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
            {/* Table Header Banner */}
            <div className="bg-[#121212] text-white p-4 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs sm:text-sm font-bold tracking-wide font-editorial">
                  {c.officialRoster}
                </h4>
              </div>
              <span className="text-[11px] text-neutral-400">
                {language === 'bn'
                  ? `মোট কার্যনির্বাহী সদস্য সংখ্যা: ${effectiveMembers.length.toString().replace(/\d/g, d => ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'][parseInt(d, 10)])} জন`
                  : `Total ${effectiveMembers.length} Council Members`}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0f242d] text-white text-xs font-bold border-b border-neutral-200">
                    <th className="py-3 px-4 w-14 text-center font-mono">ক্রমিক</th>
                    <th className="py-3 px-4 w-20 text-center">{c.photoCol}</th>
                    <th className="py-3 px-6">{c.nameCol}</th>
                    <th className="py-3 px-6">{c.designationCol}</th>
                    <th className="py-3 px-4 hidden md:table-cell">{c.categoryCol}</th>
                    <th className="py-3 px-4 text-right">কার্যক্রম</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 text-xs text-neutral-800">
                  {filteredMembers.map((member, idx) => {
                    const badge = getCategoryBadge(member.category, member.designation[language]);
                    const isEven = idx % 2 === 0;

                    return (
                      <tr 
                        key={member.id}
                        onClick={() => setSelectedMember(member)}
                        className={`hover:bg-amber-50/50 transition-colors cursor-pointer ${
                          isEven ? 'bg-white' : 'bg-neutral-50/60'
                        } ${member.rank <= 4 ? 'font-semibold' : ''}`}
                      >
                        {/* Serial No */}
                        <td className="py-3 px-4 text-center font-mono text-neutral-500">
                          {member.rank.toString().padStart(2, '0')}
                        </td>

                        {/* Photo / Avatar */}
                        <td className="py-2.5 px-4 text-center">
                          <div className={`w-10 h-10 mx-auto rounded-lg flex items-center justify-center font-bold text-xs overflow-hidden relative bg-gradient-to-br ${getAvatarGradient(member.rank)}`}>
                            <span className="text-white select-none">{getAvatarInitials(member)}</span>
                            {member.avatarUrl ? (
                              <img
                                src={member.avatarUrl}
                                alt={member.name[language]}
                                referrerPolicy="no-referrer"
                                className="absolute inset-0 w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            ) : null}
                          </div>
                        </td>

                        {/* Name */}
                        <td className="py-3 px-6">
                          <div className="font-bold text-neutral-900 text-xs sm:text-sm">
                            {member.name[language]}
                          </div>
                          <div className="text-[11px] text-neutral-400">
                            {language === 'bn' ? member.name.en : member.name.bn}
                          </div>
                        </td>

                        {/* Designation */}
                        <td className="py-3 px-6">
                          <span className={`inline-block font-bold text-xs ${
                            member.rank === 1 ? 'text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200' :
                            member.rank === 4 ? 'text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200' :
                            'text-neutral-900'
                          }`}>
                            {member.designation[language]}
                          </span>
                        </td>

                        {/* Category */}
                        <td className="py-3 px-4 hidden md:table-cell">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                            {badge.label}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onOpenMemberVerification) {
                                  onOpenMemberVerification(member);
                                } else {
                                  setSelectedMember(member);
                                }
                              }}
                              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                              title="QR Code"
                            >
                              <QrCode className="w-3 h-3 text-emerald-600" />
                              <span>QR</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedMember(member);
                              }}
                              className="text-xs text-[#c8102e] hover:underline font-semibold"
                            >
                              {language === 'bn' ? 'প্রোফাইল' : 'Profile'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. VIEW MODE: HIERARCHY ORGANOGRAM */}
        {viewMode === 'hierarchy' && (
          <div className="mt-6 space-y-6">
            
            {/* Level 1: Chairman */}
            <div className="bg-gradient-to-r from-amber-900 via-neutral-900 to-amber-950 text-white rounded-2xl p-6 shadow-md border border-amber-500/40">
              <div className="text-center max-w-md mx-auto">
                <span className="inline-block bg-amber-400 text-neutral-950 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-2">
                  {language === 'bn' ? 'সর্বোচ্চ নেতৃত্ব (Chairman)' : 'Supreme Executive Head'}
                </span>
                
                {effectiveMembers.filter(m => m.rank === 1).map(chairman => (
                  <div key={chairman.id} className="mt-2 space-y-2">
                    <div className="w-20 h-20 mx-auto rounded-2xl bg-amber-500 text-neutral-950 flex items-center justify-center font-black text-xl shadow-lg border-2 border-white overflow-hidden relative">
                      <span className="text-neutral-950 select-none">{getAvatarInitials(chairman)}</span>
                      {chairman.avatarUrl ? (
                        <img
                          src={chairman.avatarUrl}
                          alt={chairman.name[language]}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : null}
                    </div>
                    <h3 className="text-lg font-bold text-amber-200 font-editorial">
                      {chairman.name[language]}
                    </h3>
                    <p className="text-xs text-amber-300/80 font-bold uppercase tracking-wider">
                      {chairman.designation[language]}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Level 2: Vice Chairmen & Secretary General */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {effectiveMembers.filter(m => m.rank === 2 || m.rank === 3 || m.rank === 4).map(leader => (
                <div 
                  key={leader.id}
                  onClick={() => setSelectedMember(leader)}
                  className={`bg-white rounded-xl p-5 border shadow-xs hover:shadow-md transition-all cursor-pointer text-center ${
                    leader.rank === 4 ? 'border-red-400 ring-2 ring-red-400/20' : 'border-neutral-200'
                  }`}
                >
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block mb-2 ${
                    leader.rank === 4 ? 'bg-red-100 text-red-900 border border-red-300' : 'bg-slate-100 text-slate-800'
                  }`}>
                    {leader.designation[language]}
                  </span>
                  <div className={`w-14 h-14 mx-auto rounded-xl flex items-center justify-center font-bold text-sm mb-2 overflow-hidden relative bg-gradient-to-br ${getAvatarGradient(leader.rank)} shadow-xs`}>
                    <span className="text-white select-none">{getAvatarInitials(leader)}</span>
                    {leader.avatarUrl ? (
                      <img
                        src={leader.avatarUrl}
                        alt={leader.name[language]}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : null}
                  </div>
                  <h4 className="text-sm font-bold text-neutral-900">
                    {leader.name[language]}
                  </h4>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {leader.rank === 4 ? (language === 'bn' ? 'প্রধান নির্বাহী পরিচালন' : 'Chief Operating Secretariat') : (language === 'bn' ? 'সিনিয়র নেতৃত্ব' : 'Senior Leadership')}
                  </p>
                </div>
              ))}
            </div>

            {/* Level 3: Joint Secretaries */}
            <div className="bg-white rounded-2xl p-6 border border-neutral-200 space-y-3">
              <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {language === 'bn' ? 'যুগ্ম মহাসচিব পরিষদ (Joint Secretaries)' : 'Joint Secretariat Council'}
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {effectiveMembers.filter(m => m.rank >= 5 && m.rank <= 8).map(member => (
                  <div 
                    key={member.id}
                    onClick={() => setSelectedMember(member)}
                    className="bg-neutral-50 p-3 rounded-xl border border-neutral-200 hover:border-blue-400 transition-colors cursor-pointer flex items-center gap-3"
                  >
                    <div className="w-11 h-11 rounded-lg bg-blue-900 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 overflow-hidden relative">
                      <span className="text-white select-none">{getAvatarInitials(member)}</span>
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name[language]}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-neutral-900 truncate">{member.name[language]}</div>
                      <div className="text-[11px] text-blue-700 font-medium">{member.designation[language]}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Level 4: Specialized Secretaries */}
            <div className="bg-white rounded-2xl p-6 border border-neutral-200 space-y-3">
              <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {language === 'bn' ? 'বিষয়ভিত্তিক সম্পাদকীয় পরিচালকবৃন্দ (Departmental Secretaries)' : 'Departmental Wings'}
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {effectiveMembers.filter(m => m.category === 'secretaries').map(member => (
                  <div 
                    key={member.id}
                    onClick={() => setSelectedMember(member)}
                    className="bg-neutral-50 p-3 rounded-xl border border-neutral-200 hover:border-emerald-400 transition-colors cursor-pointer flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-lg bg-emerald-900 text-emerald-200 flex items-center justify-center font-bold text-xs flex-shrink-0 overflow-hidden relative">
                      <span className="text-emerald-200 select-none">{getAvatarInitials(member)}</span>
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name[language]}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-neutral-900 truncate">{member.name[language]}</div>
                      <div className="text-[11px] text-emerald-800 font-semibold truncate">{member.designation[language]}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Level 5: Executive Members */}
            <div className="bg-white rounded-2xl p-6 border border-neutral-200 space-y-3">
              <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
                <span className="w-2.5 h-2.5 rounded-full bg-neutral-600"></span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {language === 'bn' ? 'কার্যনির্বাহী সদস্যবৃন্দ (Executive Committee Members)' : 'Executive Council Members'}
                </h4>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {effectiveMembers.filter(m => m.category === 'executive_members').map(member => (
                  <div 
                    key={member.id}
                    onClick={() => setSelectedMember(member)}
                    className="bg-neutral-50 p-3 rounded-xl border border-neutral-200 text-center hover:border-neutral-400 transition-colors cursor-pointer"
                  >
                    <div className="w-11 h-11 mx-auto rounded-lg bg-neutral-800 text-neutral-200 flex items-center justify-center font-bold text-xs mb-1.5 overflow-hidden relative">
                      <span className="text-neutral-200 select-none">{getAvatarInitials(member)}</span>
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name[language]}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : null}
                    </div>
                    <div className="font-bold text-xs text-neutral-900 truncate">{member.name[language]}</div>
                    <div className="text-[10px] text-neutral-500 font-medium truncate">{member.designation[language]}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Profile Detail Slide-over / Modal for clicked member */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-neutral-200 overflow-hidden">
            {/* Header */}
            <div className="bg-[#121212] text-white p-5 flex items-center justify-between border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold tracking-wide uppercase text-neutral-300">
                  {c.memberDetails}
                </span>
              </div>
              <button 
                onClick={() => setSelectedMember(null)}
                className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile body */}
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div className={`w-18 h-18 rounded-2xl flex items-center justify-center font-black text-lg overflow-hidden relative bg-gradient-to-br ${getAvatarGradient(selectedMember.rank)} shadow-md flex-shrink-0`}>
                  <span className="text-white select-none">{getAvatarInitials(selectedMember)}</span>
                  {selectedMember.avatarUrl ? (
                    <img
                      src={selectedMember.avatarUrl}
                      alt={selectedMember.name[language]}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : null}
                </div>
                <div>
                  <h3 className="text-base font-bold text-neutral-900">
                    {selectedMember.name[language]}
                  </h3>
                  <p className="text-xs font-bold text-[#c8102e] mt-0.5">
                    {selectedMember.designation[language]}
                  </p>
                  <p className="text-[11px] text-neutral-500 font-mono mt-0.5">
                    ID: BLHRSF-CEC-{selectedMember.rank.toString().padStart(2, '0')}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-neutral-700 bg-neutral-50 p-4 rounded-xl border border-neutral-200">
                <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                  <span className="text-neutral-500">{language === 'bn' ? 'পদমর্যাদা ক্রম:' : 'Official Hierarchy Rank:'}</span>
                  <strong className="font-mono text-neutral-900">#{selectedMember.rank}</strong>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                  <span className="text-neutral-500">{language === 'bn' ? 'দায়িত্বপ্রাপ্ত শাখা:' : 'Assigned Directorate:'}</span>
                  <span className="font-semibold text-neutral-900">
                    {selectedMember.designation[language]}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                  <span className="text-neutral-500">{language === 'bn' ? 'কেন্দ্রীয় পরিষদ:' : 'Council Board:'}</span>
                  <span className="font-semibold text-neutral-900">
                    {language === 'bn' ? 'পূর্ণাঙ্গ কার্যনির্বাহী পরিষদ ২০২৬' : 'Central Executive Council 2026'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">{language === 'bn' ? 'সদস্যপদ স্ট্যাটাস:' : 'Accreditation Status:'}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{language === 'bn' ? 'সক্রিয় ও অনুমোদিত' : 'Active & Accredited'}</span>
                  </span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-xs text-amber-900 space-y-1">
                <strong className="block font-bold">
                  {language === 'bn' ? 'দাপ্তরিক যোগাযোগ নীতিমালা:' : 'Official Mandate Protocol:'}
                </strong>
                <p className="text-[11px] leading-relaxed text-amber-950">
                  {language === 'bn' 
                    ? 'কেন্দ্রীয় কার্যনির্বাহী কর্মকর্তাদের সাথে যেকোনো প্রাতিষ্ঠানিক সমন্বয় বা মানবাধিকার জরুরি নোটিশের জন্য প্রধান কার্যালয়ের সমন্বয় সেল (+৮৮০১৬৭৬৬৭৭৩৮৯, +৮৮০১৯১২৫৪৯৬৮৩) অথবা info@blhrsf.bd-এ যোগাযোগ করুন।'
                    : 'For institutional collaboration or urgent human rights matters regarding executive members, please contact the central coordination secretariat at +880 1676-677389, +880 1912-549683 or info@blhrsf.bd.'}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                {onOpenMemberVerification && (
                  <button
                    onClick={() => {
                      const m = selectedMember;
                      setSelectedMember(null);
                      onOpenMemberVerification(m);
                    }}
                    className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white py-2.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                  >
                    <QrCode className="w-4 h-4 text-emerald-200" />
                    <span>{language === 'bn' ? 'ডিজিটাল আইডি ও QR কোড' : 'Digital ID & QR Code'}</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedMember(null)}
                  className="flex-1 bg-neutral-900 hover:bg-black text-white py-2.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
