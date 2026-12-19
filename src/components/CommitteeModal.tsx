import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  ShieldCheck,
  Users,
  Printer,
  CheckCircle2,
  LayoutGrid,
  Table as TableIcon,
  ChevronRight,
  QrCode,
  MapPin,
  Building2,
  Layers,
  List,
  RotateCcw
} from 'lucide-react';
import { Language, CommitteeCategory, CommitteeMember } from '../types';
import { centralCommitteeMembers } from '../data/committee';
import {
  BANGLADESH_DIVISIONS,
  UNASSIGNED_KEY,
  formatMemberLocationText,
  getDistrictsByDivision,
  groupMembersByLocation,
  resolveMemberLocation
} from '../data/bangladeshLocations';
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
  const [selectedCategory, setSelectedCategory] = useState<CommitteeCategory | 'all'>('all');
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedUpazila, setSelectedUpazila] = useState<string>('all');
  const [groupByLocation, setGroupByLocation] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');
  const [selectedMember, setSelectedMember] = useState<CommitteeMember | null>(null);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const effectiveMembers = useMemo(
    () =>
      (members && members.length > 0 ? members : centralCommitteeMembers).filter(
        (m) => m.status !== 'removed'
      ),
    [members]
  );

  const membersWithLocation = useMemo(
    () => effectiveMembers.map((member) => ({ member, loc: resolveMemberLocation(member) })),
    [effectiveMembers]
  );

  const divisionCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of membersWithLocation) {
      map.set(item.loc.divisionKey, (map.get(item.loc.divisionKey) || 0) + 1);
    }
    return map;
  }, [membersWithLocation]);

  const districtOptions = useMemo(() => {
    const scoped =
      selectedDivision === 'all'
        ? membersWithLocation
        : membersWithLocation.filter((item) => item.loc.divisionKey === selectedDivision);
    const map = new Map<string, { key: string; label: string; count: number }>();
    for (const item of scoped) {
      const label =
        item.loc.districtKey === UNASSIGNED_KEY
          ? language === 'bn'
            ? 'অনির্ধারিত'
            : 'Unassigned'
          : language === 'bn'
          ? item.loc.districtBn
          : item.loc.districtEn;
      const existing = map.get(item.loc.districtKey);
      if (existing) existing.count += 1;
      else map.set(item.loc.districtKey, { key: item.loc.districtKey, label, count: 1 });
    }
    if (selectedDivision !== 'all' && selectedDivision !== UNASSIGNED_KEY) {
      for (const dist of getDistrictsByDivision(selectedDivision)) {
        if (!map.has(dist.en)) {
          map.set(dist.en, {
            key: dist.en,
            label: language === 'bn' ? dist.bn : dist.en,
            count: 0
          });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.label.localeCompare(b.label, language === 'bn' ? 'bn' : 'en');
    });
  }, [membersWithLocation, selectedDivision, language]);

  const upazilaOptions = useMemo(() => {
    const scoped = membersWithLocation.filter((item) => {
      if (selectedDivision !== 'all' && item.loc.divisionKey !== selectedDivision) return false;
      if (selectedDistrict !== 'all' && item.loc.districtKey !== selectedDistrict) return false;
      return true;
    });
    const map = new Map<string, { key: string; label: string; count: number }>();
    for (const item of scoped) {
      const label =
        item.loc.upazilaKey === UNASSIGNED_KEY
          ? language === 'bn'
            ? item.loc.upazilaLabelBn
            : item.loc.upazilaLabelEn
          : item.loc.upazilaLabelBn;
      const existing = map.get(item.loc.upazilaKey);
      if (existing) existing.count += 1;
      else map.set(item.loc.upazilaKey, { key: item.loc.upazilaKey, label, count: 1 });
    }
    return Array.from(map.values()).sort((a, b) => {
      if (a.key === UNASSIGNED_KEY) return 1;
      if (b.key === UNASSIGNED_KEY) return -1;
      if (b.count !== a.count) return b.count - a.count;
      return a.label.localeCompare(b.label, language === 'bn' ? 'bn' : 'en');
    });
  }, [membersWithLocation, selectedDivision, selectedDistrict, language]);

  const filteredMembers = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return membersWithLocation
      .filter(({ member, loc }) => {
        if (selectedCategory !== 'all' && member.category !== selectedCategory) return false;
        if (selectedDivision !== 'all' && loc.divisionKey !== selectedDivision) return false;
        if (selectedDistrict !== 'all' && loc.districtKey !== selectedDistrict) return false;
        if (selectedUpazila !== 'all' && loc.upazilaKey !== selectedUpazila) return false;
        if (!query) return true;
        const haystack = [
          member.name.bn,
          member.name.en,
          member.designation.bn,
          member.designation.en,
          loc.divisionBn,
          loc.divisionEn,
          loc.districtBn,
          loc.districtEn,
          loc.upazilaLabelBn,
          loc.upazilaLabelEn
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      })
      .map((item) => item.member);
  }, [membersWithLocation, selectedCategory, selectedDivision, selectedDistrict, selectedUpazila, searchQuery]);

  const groupedByLocation = useMemo(
    () => groupMembersByLocation(filteredMembers, language),
    [filteredMembers, language]
  );

  if (!isOpen) return null;

  const t = translations[language];
  const c = t.committee;

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedDivision !== 'all' ||
    selectedDistrict !== 'all' ||
    selectedUpazila !== 'all';

  const categoriesList: { id: CommitteeCategory | 'all'; label: string; count: number }[] = [
    { id: 'all', label: c.allMembers, count: effectiveMembers.length },
    {
      id: 'top_leadership',
      label: language === 'bn' ? 'শীর্ষ নেতৃত্ব' : 'Top Leadership',
      count: effectiveMembers.filter((m) => m.category === 'top_leadership').length
    },
    {
      id: 'secretariat',
      label: language === 'bn' ? 'মহাসচিব ও যুগ্ম মহাসচিব' : 'Secretariat',
      count: effectiveMembers.filter((m) => m.category === 'secretariat').length
    },
    {
      id: 'secretaries',
      label: language === 'bn' ? 'সম্পাদকবৃন্দ' : 'Secretaries',
      count: effectiveMembers.filter((m) => m.category === 'secretaries').length
    },
    {
      id: 'executive_members',
      label: language === 'bn' ? 'নির্বাহী সদস্য' : 'Executive Members',
      count: effectiveMembers.filter((m) => m.category === 'executive_members').length
    }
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
        headerSubtitle: 'Official Division / District / Upazila Committee Roster',
        title: c.title,
        metaRows: [
          [c.totalMembers, String(filteredMembers.length)],
          ['Portal', 'https://blhrsf.bd']
        ],
        sections: groupedByLocation.map((divGroup) => ({
          heading: `${divGroup.label} (${divGroup.totalMembers})`,
          lines: divGroup.districts.flatMap((distGroup) =>
            distGroup.upazilas.flatMap((upzGroup) => [
              `— ${distGroup.label} / ${upzGroup.label} (${upzGroup.members.length})`,
              ...upzGroup.members.map(
                (m) =>
                  `   #${m.rank.toString().padStart(2, '0')} | ${m.memberCode || `BLHRSF-CEC-${m.rank.toString().padStart(3, '0')}`} — ${m.name[language]} (${m.designation[language]})`
              )
            ])
          )
        }))
      })
    );
  };

  const renderTable = (list: CommitteeMember[]) => (
    <div className="border border-neutral-200 rounded-xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#0f242d] text-white text-xs font-bold">
              <th className="py-2.5 px-3 w-12 text-center font-mono">SL</th>
              <th className="py-2.5 px-3 w-14 text-center">{c.photoCol}</th>
              <th className="py-2.5 px-4">{c.nameCol}</th>
              <th className="py-2.5 px-4">{c.designationCol}</th>
              <th className="py-2.5 px-4 hidden md:table-cell">
                {language === 'bn' ? 'এলাকা' : 'Area'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-xs text-neutral-800">
            {list.map((member, idx) => (
              <tr
                key={member.id}
                onClick={() => setSelectedMember(member)}
                className={`hover:bg-amber-50/60 transition-colors cursor-pointer ${
                  idx % 2 === 0 ? 'bg-white' : 'bg-neutral-50/70'
                }`}
              >
                <td className="py-2.5 px-3 text-center font-mono text-neutral-500 font-bold">
                  {member.rank.toString().padStart(2, '0')}
                </td>
                <td className="py-2 px-3 text-center">
                  <div
                    className={`w-9 h-9 mx-auto rounded-lg flex items-center justify-center font-bold text-xs overflow-hidden relative bg-gradient-to-br ${getAvatarGradient(member.rank)}`}
                  >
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
                <td className="py-2.5 px-4">
                  <div className="font-bold text-neutral-900 text-xs sm:text-sm">
                    {member.name[language]}
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    {language === 'bn' ? member.name.en : member.name.bn}
                  </div>
                </td>
                <td className="py-2.5 px-4 font-semibold">
                  <span
                    className={`inline-block font-bold text-xs ${
                      member.rank === 1
                        ? 'text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-300'
                        : member.rank === 4
                        ? 'text-red-800 bg-red-50 px-2 py-0.5 rounded border border-red-300'
                        : 'text-neutral-900'
                    }`}
                  >
                    {member.designation[language]}
                  </span>
                </td>
                <td className="py-2.5 px-4 hidden md:table-cell text-neutral-600 text-[11px]">
                  {formatMemberLocationText(member, language)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderCards = (list: CommitteeMember[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
      {list.map((member) => (
        <div
          key={member.id}
          onClick={() => setSelectedMember(member)}
          className="bg-white p-3.5 rounded-xl border border-neutral-200 hover:border-[#c8102e] hover:shadow-md transition-all cursor-pointer flex items-center gap-3 min-w-0"
        >
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 overflow-hidden relative bg-gradient-to-br ${getAvatarGradient(member.rank)}`}
          >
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
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-neutral-400">#{member.rank}</span>
              <h4 className="text-xs sm:text-sm font-bold text-neutral-900 truncate">
                {member.name[language]}
              </h4>
            </div>
            <p className="text-xs font-bold text-[#c8102e] mt-0.5 truncate">
              {member.designation[language]}
            </p>
            <p className="text-[11px] text-neutral-500 mt-0.5 truncate flex items-center gap-1">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{formatMemberLocationText(member, language)}</span>
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-400 flex-shrink-0" />
        </div>
      ))}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[94vh] flex flex-col shadow-2xl border border-neutral-200 overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-[#0a2540] text-white flex items-center justify-between border-b border-neutral-800 flex-shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <OfficialLogo className="w-11 h-11 flex-shrink-0" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold font-editorial text-white truncate">
                  {c.title}
                </h3>
                <span className="text-[10px] font-mono bg-neutral-800 text-amber-400 px-2 py-0.5 rounded border border-neutral-700">
                  {c.totalMembers}: {effectiveMembers.length}
                </span>
              </div>
              <p className="text-xs text-neutral-300 truncate">{c.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {onOpenMembershipApplication && (
              <button
                onClick={() => {
                  onClose();
                  onOpenMembershipApplication();
                }}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">{language === 'bn' ? 'সদস্যপদ আবেদন' : 'Apply'}</span>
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

        {/* Modal Controls */}
        <div className="p-3.5 sm:p-4 border-b border-neutral-200 bg-neutral-50/70 space-y-2.5 flex-shrink-0">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={c.searchPlaceholder}
                className="w-full pl-9 pr-8 py-1.5 bg-white border border-neutral-300 rounded-lg text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#c8102e]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <div className="flex items-center bg-white p-0.5 rounded-lg border border-neutral-300">
                <button
                  type="button"
                  onClick={() => setGroupByLocation(true)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    groupByLocation ? 'bg-[#0a2540] text-white' : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'এলাকাভিত্তিক' : 'Grouped'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGroupByLocation(false)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    !groupByLocation ? 'bg-[#0a2540] text-white' : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'তালিকা' : 'Flat'}</span>
                </button>
              </div>

              <div className="flex items-center bg-white p-0.5 rounded-lg border border-neutral-300">
                <button
                  onClick={() => setViewMode('table')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    viewMode === 'table' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>{c.viewTable}</span>
                </button>
                <button
                  onClick={() => setViewMode('cards')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    viewMode === 'cards' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>{c.viewCards}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Cascading Division / District / Upazila Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <select
              value={selectedDivision}
              onChange={(e) => {
                setSelectedDivision(e.target.value);
                setSelectedDistrict('all');
                setSelectedUpazila('all');
              }}
              className="border border-neutral-300 rounded-lg px-2.5 py-1.5 text-xs bg-white text-neutral-800"
            >
              <option value="all">{language === 'bn' ? 'সকল বিভাগ' : 'All Divisions'}</option>
              {BANGLADESH_DIVISIONS.map((div) => (
                <option key={div.value} value={div.value}>
                  {language === 'bn' ? `${div.bn} বিভাগ` : `${div.en} Div.`} ({divisionCounts.get(div.value) || 0})
                </option>
              ))}
            </select>

            <select
              value={selectedDistrict}
              onChange={(e) => {
                setSelectedDistrict(e.target.value);
                setSelectedUpazila('all');
              }}
              className="border border-neutral-300 rounded-lg px-2.5 py-1.5 text-xs bg-white text-neutral-800"
            >
              <option value="all">{language === 'bn' ? 'সকল জেলা' : 'All Districts'}</option>
              {districtOptions.map((dist) => (
                <option key={dist.key} value={dist.key}>
                  {dist.label} ({dist.count})
                </option>
              ))}
            </select>

            <select
              value={selectedUpazila}
              onChange={(e) => setSelectedUpazila(e.target.value)}
              className="border border-neutral-300 rounded-lg px-2.5 py-1.5 text-xs bg-white text-neutral-800"
            >
              <option value="all">{language === 'bn' ? 'সকল উপজেলা / থানা' : 'All Upazilas / Thanas'}</option>
              {upazilaOptions.map((upz) => (
                <option key={upz.key} value={upz.key}>
                  {upz.label} ({upz.count})
                </option>
              ))}
            </select>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedDivision('all');
                  setSelectedDistrict('all');
                  setSelectedUpazila('all');
                }}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#c8102e] bg-red-50 border border-red-200 hover:bg-red-100 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'রিসেট' : 'Reset'}</span>
              </button>
            ) : (
              <div className="px-2.5 py-1.5 rounded-lg text-xs bg-white border border-neutral-200 text-neutral-600 flex items-center justify-center font-medium">
                {language === 'bn' ? `মোট ${filteredMembers.length} জন` : `${filteredMembers.length} Members`}
              </div>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            {categoriesList.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all flex items-center gap-1.5 border cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#c8102e] text-white border-[#c8102e] shadow-xs'
                    : 'bg-white text-neutral-700 hover:bg-neutral-100 border-neutral-200'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] px-1.5 rounded-full font-bold ${
                    selectedCategory === cat.id ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          {filteredMembers.length === 0 ? (
            <div className="py-12 text-center text-neutral-500 space-y-2">
              <Users className="w-10 h-10 text-neutral-300 mx-auto" />
              <p className="text-sm font-semibold">
                {language === 'bn' ? 'কোনো সদস্য পাওয়া যায়নি' : 'No members found'}
              </p>
            </div>
          ) : groupByLocation ? (
            <div className="space-y-6">
              {groupedByLocation.map((divGroup) => (
                <section key={divGroup.key} className="space-y-3.5">
                  <div className="bg-[#0a2540] text-white rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      <Building2 className="w-4 h-4 text-amber-400" />
                      <span>{divGroup.label}</span>
                    </div>
                    <span className="text-[11px] text-neutral-200">
                      {language === 'bn'
                        ? `${divGroup.totalDistricts} টি জেলা • ${divGroup.totalMembers} জন`
                        : `${divGroup.totalDistricts} District(s) • ${divGroup.totalMembers} Member(s)`}
                    </span>
                  </div>

                  {divGroup.districts.map((distGroup) => (
                    <div key={`${divGroup.key}-${distGroup.key}`} className="space-y-3 pl-0 sm:pl-2">
                      <div className="bg-neutral-100 border-l-4 border-[#c8102e] rounded-r-md px-3.5 py-2 flex items-center justify-between text-xs font-bold text-neutral-900">
                        <span>{distGroup.label}</span>
                        <span className="text-[11px] font-semibold text-neutral-600">
                          {language === 'bn'
                            ? `${distGroup.totalMembers} জন`
                            : `${distGroup.totalMembers} Member(s)`}
                        </span>
                      </div>

                      {distGroup.upazilas.map((upzGroup) => (
                        <div key={`${divGroup.key}-${distGroup.key}-${upzGroup.key}`} className="space-y-2.5 pl-0 sm:pl-3">
                          <div className="flex items-center justify-between text-xs font-semibold text-neutral-700 pb-1 border-b border-neutral-200">
                            <span className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#c8102e]" />
                              {upzGroup.label}
                            </span>
                            <span className="text-[11px] text-neutral-500">
                              {language === 'bn' ? `${upzGroup.members.length} জন` : `${upzGroup.members.length}`}
                            </span>
                          </div>
                          {viewMode === 'table' ? renderTable(upzGroup.members) : renderCards(upzGroup.members)}
                        </div>
                      ))}
                    </div>
                  ))}
                </section>
              ))}
            </div>
          ) : viewMode === 'table' ? (
            renderTable(filteredMembers)
          ) : (
            renderCards(filteredMembers)
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 sm:p-4 bg-neutral-100 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-600 flex-shrink-0">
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
                {selectedMember.memberCode || `BLHRSF-CEC-#${selectedMember.rank.toString().padStart(2, '0')}`}
              </span>
              <button
                onClick={() => setSelectedMember(null)}
                className="text-neutral-400 hover:text-neutral-800 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3.5">
              <div
                className={`w-14 h-14 rounded-xl flex items-center justify-center font-bold text-base overflow-hidden relative bg-gradient-to-br ${getAvatarGradient(selectedMember.rank)} shadow-sm flex-shrink-0`}
              >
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
              <div className="flex justify-between gap-2 border-b border-neutral-200 pb-1.5">
                <span className="text-neutral-500">{language === 'bn' ? 'ইংরেজি নাম:' : 'English Name:'}</span>
                <span className="font-semibold text-neutral-800 text-right">{selectedMember.name.en}</span>
              </div>
              <div className="flex justify-between gap-2 border-b border-neutral-200 pb-1.5">
                <span className="text-neutral-500">{language === 'bn' ? 'পদবী (ইংরেজি):' : 'English Title:'}</span>
                <span className="font-semibold text-neutral-800 text-right">{selectedMember.designation.en}</span>
              </div>
              <div className="flex justify-between gap-2 border-b border-neutral-200 pb-1.5">
                <span className="text-neutral-500">{language === 'bn' ? 'এলাকা:' : 'Location:'}</span>
                <span className="font-semibold text-neutral-800 text-right">
                  {formatMemberLocationText(selectedMember, language)}
                </span>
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
