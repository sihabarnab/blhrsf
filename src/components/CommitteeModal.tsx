import React, { useState, useMemo } from 'react';
import { 
  X, 
  Scale, 
  Search, 
  ShieldCheck, 
  Users, 
  Printer, 
  FileText, 
  Download, 
  CheckCircle2, 
  LayoutGrid, 
  Table as TableIcon,
  ChevronRight,
  ExternalLink,
  Award,
  QrCode
} from 'lucide-react';
import { Language, CommitteeCategory, CommitteeMember } from '../types';
import { centralCommitteeMembers } from '../data/committee';
import { translations } from '../data/translations';
import { OfficialLogo } from './OfficialLogo';
import { generateDocumentPdf, triggerPrintWithPdfFallback } from '../utils/pdfHelpers';

interface CommitteeModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onOpenMemberVerification?: (member: CommitteeMember) => void;
  members?: CommitteeMember[];
  onOpenMembershipApplication?: () => void;
}

export const CommitteeModal: React.FC<CommitteeModalProps> = ({
  isOpen,
  onClose,
  language,
  onOpenMemberVerification,
  members,
  onOpenMembershipApplication
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CommitteeCategory | 'all'>('top_leadership');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');
  const [selectedMember, setSelectedMember] = useState<CommitteeMember | null>(null);

  // Keyboard shortcut: Escape to close
  React.useEffect(() => {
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
  const c = t.committee;

  const effectiveMembers = (members && members.length > 0 ? members : centralCommitteeMembers).filter(
    (m) => m.status !== 'removed'
  );

  // Filtered members
  const filteredMembers = effectiveMembers.filter((m) => {
    const matchesCategory = selectedCategory === 'all' || m.category === selectedCategory;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesCategory;

    const nameBn = m.name.bn.toLowerCase();
    const nameEn = m.name.en.toLowerCase();
    const desBn = m.designation.bn.toLowerCase();
    const desEn = m.designation.en.toLowerCase();

    return matchesCategory && (
      nameBn.includes(query) || 
      nameEn.includes(query) || 
      desBn.includes(query) || 
      desEn.includes(query)
    );
  });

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
    if (rank <= 8) return 'from-blue-800 to-slate-900 text-white';
    if (rank <= 21) return 'from-emerald-800 to-slate-900 text-emerald-100';
    return 'from-neutral-700 to-neutral-900 text-neutral-200';
  };

  const handlePrint = () => {
    triggerPrintWithPdfFallback(() =>
      generateDocumentPdf({
        fileName: 'BLHRSF-Committee-Roster.pdf',
        headerSubtitle: 'Official Central Executive Committee Roster',
        title: c.title,
        metaRows: [
          [c.totalMembers, String(effectiveMembers.length)],
          ['Portal', 'https://blhrsf.bd'],
        ],
        sections: [
          {
            heading: language === 'bn' ? 'কার্যনির্বাহী সদস্যবৃন্দ' : 'Council Officials',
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
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[94vh] flex flex-col shadow-2xl border border-neutral-200 overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-6 bg-[#0a2540] text-white flex items-center justify-between border-b border-neutral-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <OfficialLogo className="w-12 h-12 flex-shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold font-editorial text-white">
                  {c.title}
                </h3>
                <span className="text-[10px] font-mono bg-neutral-800 text-amber-400 px-2 py-0.5 rounded border border-neutral-700">
                  {c.totalMembers}: {effectiveMembers.length}
                </span>
              </div>
              <p className="text-xs text-neutral-300">
                {c.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenMembershipApplication && (
              <button
                onClick={() => {
                  onClose();
                  onOpenMembershipApplication();
                }}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>{language === 'bn' ? 'সদস্যপদ আবেদন' : 'Apply to Join'}</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              title="Print Roster"
              className="p-2 text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 rounded-lg transition-colors hidden sm:flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{language === 'bn' ? 'প্রিন্ট' : 'Print'}</span>
            </button>

            <button 
              onClick={onClose}
              className="text-neutral-400 hover:text-white p-2 rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Modal Controls: Search and Filter Pills */}
        <div className="p-4 sm:p-5 border-b border-neutral-200 bg-neutral-50/70 space-y-3 flex-shrink-0">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={c.searchPlaceholder}
                className="w-full pl-9 pr-8 py-2 bg-white border border-neutral-300 rounded-lg text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#c8102e]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* View Switcher */}
            <div className="flex items-center bg-white p-0.5 rounded-lg border border-neutral-300 shadow-xs self-end sm:self-auto">
              <button
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  viewMode === 'table' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>{c.viewTable}</span>
              </button>

              <button
                onClick={() => setViewMode('cards')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  viewMode === 'cards' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{c.viewCards}</span>
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categoriesList.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 border cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#c8102e] text-white border-[#c8102e] shadow-xs'
                    : 'bg-white text-neutral-700 hover:bg-neutral-100 border-neutral-200'
                }`}
              >
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  selectedCategory === cat.id ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-600'
                }`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {filteredMembers.length === 0 ? (
            <div className="py-12 text-center text-neutral-500 space-y-2">
              <Users className="w-10 h-10 text-neutral-300 mx-auto" />
              <p className="text-sm font-semibold">{language === 'bn' ? 'কোনো সদস্য পাওয়া যায়নি' : 'No members found'}</p>
            </div>
          ) : viewMode === 'table' ? (
            <div className="border border-neutral-200 rounded-xl overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0f242d] text-white text-xs font-bold">
                    <th className="py-3 px-3 sm:px-4 w-12 text-center font-mono">SL</th>
                    <th className="py-3 px-3 sm:px-4 w-16 text-center">{c.photoCol}</th>
                    <th className="py-3 px-4 sm:px-6">{c.nameCol}</th>
                    <th className="py-3 px-4 sm:px-6">{c.designationCol}</th>
                    <th className="py-3 px-4 hidden md:table-cell">{c.categoryCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 text-xs text-neutral-800">
                  {filteredMembers.map((member, idx) => (
                    <tr 
                      key={member.id}
                      onClick={() => setSelectedMember(member)}
                      className={`hover:bg-amber-50/60 transition-colors cursor-pointer ${
                        idx % 2 === 0 ? 'bg-white' : 'bg-neutral-50/70'
                      }`}
                    >
                      <td className="py-3 px-3 sm:px-4 text-center font-mono text-neutral-500 font-bold">
                        {member.rank.toString().padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 text-center">
                        <div className={`w-9 h-9 mx-auto rounded-lg flex items-center justify-center font-bold text-xs overflow-hidden relative bg-gradient-to-br ${getAvatarGradient(member.rank)}`}>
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
                      <td className="py-3 px-4 sm:px-6">
                        <div className="font-bold text-neutral-900 text-xs sm:text-sm">
                          {member.name[language]}
                        </div>
                        <div className="text-[11px] text-neutral-400">
                          {language === 'bn' ? member.name.en : member.name.bn}
                        </div>
                      </td>
                      <td className="py-3 px-4 sm:px-6 font-semibold">
                        <span className={`inline-block font-bold text-xs ${
                          member.rank === 1 ? 'text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-300' :
                          member.rank === 4 ? 'text-red-800 bg-red-50 px-2 py-0.5 rounded border border-red-300' :
                          'text-neutral-900'
                        }`}>
                          {member.designation[language]}
                        </span>
                      </td>
                      <td className="py-3 px-4 hidden md:table-cell text-neutral-500 text-[11px]">
                        {member.category === 'top_leadership' ? (language === 'bn' ? 'শীর্ষ নেতৃত্ব' : 'Leadership') :
                         member.category === 'secretariat' ? (language === 'bn' ? 'সচিবালয়' : 'Secretariat') :
                         member.category === 'secretaries' ? (language === 'bn' ? 'সম্পাদকীয় শাখা' : 'Secretary Wing') :
                         (language === 'bn' ? 'কার্যনির্বাহী' : 'Executive')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMembers.map((member) => (
                <div
                  key={member.id}
                  onClick={() => setSelectedMember(member)}
                  className="bg-white p-4 rounded-xl border border-neutral-200 hover:border-[#c8102e] hover:shadow-md transition-all cursor-pointer flex items-center gap-3.5"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 overflow-hidden relative bg-gradient-to-br ${getAvatarGradient(member.rank)}`}>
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
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-neutral-400">#{member.rank}</span>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900 truncate">
                        {member.name[language]}
                      </h4>
                    </div>
                    <p className="text-xs font-bold text-[#c8102e] mt-0.5 truncate">
                      {member.designation[language]}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-400 flex-shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-neutral-100 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-600 flex-shrink-0">
          <div className="flex items-center gap-2 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{c.officialAuthority}</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-neutral-900 hover:bg-black text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            {language === 'bn' ? 'সম্পন্ন' : 'Done'}
          </button>
        </div>

      </div>

      {/* Nested Member Detail Dialog */}
      {selectedMember && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-neutral-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-neutral-400">
                BLHRSF-CEC-#{selectedMember.rank.toString().padStart(2, '0')}
              </span>
              <button onClick={() => setSelectedMember(null)} className="text-neutral-400 hover:text-neutral-800 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3.5">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center font-bold text-base overflow-hidden relative bg-gradient-to-br ${getAvatarGradient(selectedMember.rank)} shadow-sm flex-shrink-0`}>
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
                <h3 className="text-base font-bold text-neutral-900">{selectedMember.name[language]}</h3>
                <p className="text-xs font-bold text-[#c8102e]">{selectedMember.designation[language]}</p>
              </div>
            </div>

            <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-200 text-xs space-y-2">
              <div className="flex justify-between border-b border-neutral-200 pb-1.5">
                <span className="text-neutral-500">{language === 'bn' ? 'ইংরেজি নাম:' : 'English Name:'}</span>
                <span className="font-semibold text-neutral-800">{selectedMember.name.en}</span>
              </div>
              <div className="flex justify-between border-b border-neutral-200 pb-1.5">
                <span className="text-neutral-500">{language === 'bn' ? 'পদবী (ইংরেজি):' : 'English Title:'}</span>
                <span className="font-semibold text-neutral-800">{selectedMember.designation.en}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">{language === 'bn' ? 'স্ট্যাটাস:' : 'Status:'}</span>
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{language === 'bn' ? 'অনুমোদিত সদস্য' : 'Verified Member'}</span>
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              {onOpenMemberVerification && (
                <button
                  onClick={() => {
                    const m = selectedMember;
                    setSelectedMember(null);
                    onOpenMemberVerification(m);
                  }}
                  className="flex-1 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <QrCode className="w-3.5 h-3.5 text-emerald-200" />
                  <span>{language === 'bn' ? 'ডিজিটাল আইডি ও QR' : 'Digital ID & QR'}</span>
                </button>
              )}
              <button
                onClick={() => setSelectedMember(null)}
                className="flex-1 py-2 bg-neutral-900 text-white rounded-lg text-xs font-bold hover:bg-black cursor-pointer"
              >
                {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
