import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Award, 
  Printer, 
  LayoutGrid, 
  Table as TableIcon,
  ChevronRight,
  ExternalLink,
  QrCode,
  ShieldCheck,
  UserPlus,
  Phone,
  Mail,
  MapPin,
  Home,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';
import { Language, CommitteeCategory, CommitteeMember } from '../types';
import { centralCommitteeMembers } from '../data/committee';
import { translations } from '../data/translations';
import { OfficialLogo } from '../components/OfficialLogo';
import { generateDocumentPdf, triggerPrintWithPdfFallback } from '../utils/pdfHelpers';

interface CommitteePageProps {
  language: Language;
  members?: CommitteeMember[];
  onOpenMemberVerification: (member: CommitteeMember) => void;
  onNavigate: (route: string) => void;
  onOpenMembershipApplication: () => void;
}

export const CommitteePage: React.FC<CommitteePageProps> = ({
  language,
  members,
  onOpenMemberVerification,
  onNavigate,
  onOpenMembershipApplication
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CommitteeCategory | 'all'>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const t = translations[language];
  const c = t.committee;

  const effectiveMembers = (members && members.length > 0 ? members : centralCommitteeMembers).filter(
    (m) => m.status !== 'removed'
  );

  const filteredMembers = effectiveMembers.filter((m) => {
    const matchesCategory = selectedCategory === 'all' || m.category === selectedCategory;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesCategory;

    const nameBn = m.name.bn.toLowerCase();
    const nameEn = m.name.en.toLowerCase();
    const desBn = m.designation.bn.toLowerCase();
    const desEn = m.designation.en.toLowerCase();
    const code = (m.memberCode || `blhrsf-cec-${m.rank}`).toLowerCase();

    return matchesCategory && (
      nameBn.includes(query) || 
      nameEn.includes(query) || 
      desBn.includes(query) || 
      desEn.includes(query) ||
      code.includes(query)
    );
  });

  const categoriesList: { id: CommitteeCategory | 'all'; label: string; count: number }[] = [
    { id: 'all', label: language === 'bn' ? 'সকল সদস্য' : 'All Members', count: effectiveMembers.length },
    { 
      id: 'top_leadership', 
      label: language === 'bn' ? 'শীর্ষ নেতৃত্ব' : 'Top Leadership', 
      count: effectiveMembers.filter(m => m.category === 'top_leadership').length 
    },
    { 
      id: 'secretariat', 
      label: language === 'bn' ? 'মহাসচিব ও সচিবালয়' : 'Secretariat', 
      count: effectiveMembers.filter(m => m.category === 'secretariat').length 
    },
    { 
      id: 'secretaries', 
      label: language === 'bn' ? 'সম্পাদকবৃন্দ' : 'Secretaries', 
      count: effectiveMembers.filter(m => m.category === 'secretaries').length 
    },
    { 
      id: 'executive_members', 
      label: language === 'bn' ? 'কার্যনির্বাহী সদস্য' : 'Executive Members', 
      count: effectiveMembers.filter(m => m.category === 'executive_members').length 
    },
  ];

  const getAvatarInitials = (member: CommitteeMember) => {
    const nameStr = member.name[language];
    const parts = nameStr.replace(/^(অ্যাড\.|মোঃ|প্রভাষক|Adv\.|Md\.|Lecturer)\s+/i, '').split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return nameStr.substring(0, 2);
  };

  const getAvatarGradient = (rank: number) => {
    if (rank === 1) return 'from-amber-600 to-neutral-900 text-white';
    if (rank === 4) return 'from-[#c8102e] to-neutral-900 text-white';
    if (rank <= 3) return 'from-amber-700 to-neutral-800 text-white';
    if (rank <= 10) return 'from-neutral-800 to-neutral-900 text-white';
    return 'from-neutral-600 to-neutral-800 text-white';
  };

  const handlePrint = () => {
    triggerPrintWithPdfFallback(() =>
      generateDocumentPdf({
        fileName: 'BLHRSF-Executive-Committee-Roster.pdf',
        headerSubtitle: 'Official Central Executive Committee & Legal Aid Panel Roster',
        title: language === 'bn' ? 'কেন্দ্রীয় কার্যনির্বাহী পরিষদ ও লিগ্যাল এইড প্যানেল রোস্টার' : 'Central Executive Committee Roster',
        metaRows: [
          [language === 'bn' ? 'মোট সক্রিয় সদস্য:' : 'Active Officials:', String(effectiveMembers.length)],
          [language === 'bn' ? 'অফিসিয়াল পোর্টাল:' : 'Registry:', 'https://blhrsf.bd'],
        ],
        sections: [
          {
            heading: language === 'bn' ? 'কার্যনির্বাহী সদস্যবৃন্দের তালিকা' : 'Council Roster',
            lines: effectiveMembers.map(
              (m) =>
                `#${m.rank.toString().padStart(2, '0')} | ${m.memberCode || `BLHRSF-CEC-${m.rank.toString().padStart(3, '0')}`} — ${m.name[language]} (${m.designation[language]})`
            ),
          },
        ],
      })
    );
  };

  return (
    <div className="bg-[#fcfcfd] min-h-screen pb-16">
      {/* Institutional Breadcrumb & Header Bar */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <button 
                onClick={() => onNavigate('/')}
                className="hover:text-neutral-900 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>হোম</span>
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
              <span className="text-neutral-900 font-semibold">কার্যনির্বাহী পরিষদ</span>
            </div>

            <button
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>মূল পেইজে ফিরে যান</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <div className="bg-gradient-to-b from-neutral-900 to-neutral-800 text-white py-12 px-4 sm:px-6 shadow-md">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/10 text-neutral-200 text-xs font-semibold border border-white/15">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>সংবিধিবদ্ধ সর্বোচ্চ নীতিনির্ধারণী পরিষদ • সেশন ২০২৪-২০২৬</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-editorial">
                কেন্দ্রীয় কার্যনির্বাহী পরিষদ ও লিগ্যাল এইড প্যানেল
              </h1>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সাপোর্ট ফাউন্ডেশনের কেন্দ্রীয় কার্যনির্বাহী কমিটি ও সুপ্রিম কোর্ট আইনজীবী প্যানেলের সমন্বয়ে পরিচালিত অফিশিয়াল পরিচালনা পর্ষদ।
              </p>
            </div>

            {/* Quick Action Badges */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={onOpenMembershipApplication}
                className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>সদস্যপদ আবেদন করুন</span>
              </button>

              <button
                onClick={handlePrint}
                className="bg-white/10 hover:bg-white/20 text-white px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 border border-white/20 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>প্রিন্ট রস্টার</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Controls & Committee Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        
        {/* Search, Category Filter, and View Mode Toggle */}
        <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="সদস্যের নাম, পদবি বা মেম্বার কোড দিয়ে খুঁজুন..."
              className="w-full pl-10 pr-4 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2 text-xs text-neutral-400 hover:text-neutral-700"
              >
                মুছুন
              </button>
            )}
          </div>

          {/* Category Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            {categoriesList.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {cat.label} ({cat.count})
              </button>
            ))}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-lg border border-neutral-200 self-end lg:self-auto">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded flex items-center gap-1 text-xs font-medium cursor-pointer ${
                viewMode === 'cards' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
              }`}
              title="কার্ড ভিউ"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded flex items-center gap-1 text-xs font-medium cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
              }`}
              title="টেবিল ভিউ"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Members Roster View */}
        {filteredMembers.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-neutral-500">
            <Users className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-neutral-700">কোনো সদস্য পাওয়া যায়নি</p>
            <p className="text-xs text-neutral-400 mt-1">অনুগ্রহ করে অন্য নাম বা পদবি দিয়ে অনুসন্ধান করুন।</p>
          </div>
        ) : viewMode === 'cards' ? (
          /* GRID VIEW */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMembers.map((member) => (
              <div 
                key={member.id} 
                className="bg-white rounded-xl border border-neutral-200 p-5 shadow-xs hover:shadow-md hover:border-neutral-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Top Badges: Rank & Code */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                      {member.memberCode || `BLHRSF-CEC-${member.rank.toString().padStart(3, '0')}`}
                    </span>

                    <span className="text-[11px] font-semibold text-neutral-500 bg-neutral-50 px-2 py-0.5 rounded border border-neutral-200">
                      ক্রম: #{member.rank}
                    </span>
                  </div>

                  {/* Profile Header: Avatar & Names */}
                  <div className="flex items-start gap-3.5">
                    {member.avatarUrl ? (
                      <img 
                        src={member.avatarUrl} 
                        alt={member.name[language]}
                        className="w-14 h-14 rounded-full object-cover border-2 border-neutral-200 flex-shrink-0 shadow-xs" 
                      />
                    ) : (
                      <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-base bg-gradient-to-br ${getAvatarGradient(member.rank)} flex-shrink-0 shadow-xs border border-white/10`}>
                        {getAvatarInitials(member)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-neutral-900 leading-snug">
                        {member.name.bn}
                      </h3>
                      <p className="text-xs text-neutral-500 font-medium">
                        {member.name.en}
                      </p>
                      
                      <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#c8102e]">
                        <Award className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{member.designation.bn}</span>
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        {member.designation.en}
                      </div>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100 space-y-1.5 text-xs text-neutral-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                      <span>{member.location || 'ঢাকা, বাংলাদেশ'}</span>
                    </div>
                    {member.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                        <span className="font-mono">{member.phone}</span>
                      </div>
                    )}
                    {member.email && (
                      <div className="flex items-center gap-2 truncate">
                        <Mail className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                        <span className="truncate">{member.email}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Card Action: QR Digital ID Verification */}
                <div className="pt-3.5 mt-3.5 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400 capitalize">
                    {member.category.replace('_', ' ')}
                  </span>

                  <button
                    onClick={() => onOpenMemberVerification(member)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c8102e] hover:text-[#a50d24] bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg border border-red-200 transition-colors cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>ডিজিটাল কার্ড ও QR</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* TABLE VIEW */
          <div className="bg-white rounded-xl border border-neutral-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-neutral-100 text-neutral-700 font-bold border-b border-neutral-200">
                    <th className="py-3 px-4">র‍্যাঙ্ক</th>
                    <th className="py-3 px-4">সদস্য কোড</th>
                    <th className="py-3 px-4">নাম</th>
                    <th className="py-3 px-4">পদবি (বাংলা ও ইংরেজি)</th>
                    <th className="py-3 px-4">শাখা / অবস্থান</th>
                    <th className="py-3 px-4 text-right">ডিজিটাল ভেরিফিকেশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {filteredMembers.map((member) => (
                    <tr key={member.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-neutral-600">
                        #{member.rank}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#c8102e]">
                        {member.memberCode || `BLHRSF-CEC-${member.rank.toString().padStart(3, '0')}`}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-neutral-900">{member.name.bn}</div>
                        <div className="text-[11px] text-neutral-500">{member.name.en}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-neutral-800">{member.designation.bn}</div>
                        <div className="text-[11px] text-neutral-500">{member.designation.en}</div>
                      </td>
                      <td className="py-3 px-4 text-neutral-600">
                        {member.location || 'ঢাকা, বাংলাদেশ'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => onOpenMemberVerification(member)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-800 hover:text-white bg-neutral-100 hover:bg-neutral-900 px-3 py-1.5 rounded border border-neutral-300 transition-colors cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>যাচাই</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
