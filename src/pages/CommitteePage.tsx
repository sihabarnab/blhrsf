import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Award,
  Printer,
  LayoutGrid,
  Table as TableIcon,
  ChevronRight,
  QrCode,
  ShieldCheck,
  UserPlus,
  Phone,
  Mail,
  MapPin,
  Home,
  ArrowLeft,
  Building2,
  RotateCcw,
  Layers,
  List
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
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedUpazila, setSelectedUpazila] = useState<string>('all');
  const [groupByLocation, setGroupByLocation] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const effectiveMembers = useMemo(
    () =>
      (members && members.length > 0 ? members : centralCommitteeMembers).filter(
        (m) => m.status !== 'removed'
      ),
    [members]
  );

  // Pre-resolve locations once for fast cascading filters and counts
  const membersWithLocation = useMemo(
    () =>
      effectiveMembers.map((member) => ({
        member,
        loc: resolveMemberLocation(member)
      })),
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
      const existing = map.get(item.loc.districtKey);
      const label =
        item.loc.districtKey === UNASSIGNED_KEY
          ? language === 'bn'
            ? 'অনির্ধারিত জেলা'
            : 'Unassigned'
          : language === 'bn'
          ? item.loc.districtBn
          : item.loc.districtEn;
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.loc.districtKey, { key: item.loc.districtKey, label, count: 1 });
      }
    }

    // Also include all standard districts of the selected division with (0) when no member yet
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
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.loc.upazilaKey, { key: item.loc.upazilaKey, label, count: 1 });
      }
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

        const code = (member.memberCode || `blhrsf-cec-${member.rank}`).toLowerCase();
        const haystack = [
          member.name.bn,
          member.name.en,
          member.designation.bn,
          member.designation.en,
          code,
          loc.divisionBn,
          loc.divisionEn,
          loc.districtBn,
          loc.districtEn,
          loc.upazilaLabelBn,
          loc.upazilaLabelEn,
          member.location || ''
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

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedDivision !== 'all' ||
    selectedDistrict !== 'all' ||
    selectedUpazila !== 'all';

  const handleDivisionChange = (nextDivision: string) => {
    setSelectedDivision(nextDivision);
    setSelectedDistrict('all');
    setSelectedUpazila('all');
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setSelectedDistrict(nextDistrict);
    setSelectedUpazila('all');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedDivision('all');
    setSelectedDistrict('all');
    setSelectedUpazila('all');
  };

  const categoriesList: { id: CommitteeCategory | 'all'; label: string; count: number }[] = [
    { id: 'all', label: language === 'bn' ? 'সকল সদস্য' : 'All Members', count: effectiveMembers.length },
    {
      id: 'top_leadership',
      label: language === 'bn' ? 'শীর্ষ নেতৃত্ব' : 'Top Leadership',
      count: effectiveMembers.filter((m) => m.category === 'top_leadership').length
    },
    {
      id: 'secretariat',
      label: language === 'bn' ? 'মহাসচিব ও সচিবালয়' : 'Secretariat',
      count: effectiveMembers.filter((m) => m.category === 'secretariat').length
    },
    {
      id: 'secretaries',
      label: language === 'bn' ? 'সম্পাদকবৃন্দ' : 'Secretaries',
      count: effectiveMembers.filter((m) => m.category === 'secretaries').length
    },
    {
      id: 'executive_members',
      label: language === 'bn' ? 'কার্যনির্বাহী সদস্য' : 'Executive Members',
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
    if (rank <= 3) return 'from-amber-700 to-neutral-800 text-white';
    if (rank <= 10) return 'from-neutral-800 to-neutral-900 text-white';
    return 'from-neutral-600 to-neutral-800 text-white';
  };

  const handlePrint = () => {
    triggerPrintWithPdfFallback(() =>
      generateDocumentPdf({
        fileName: 'BLHRSF-Executive-Committee-Roster.pdf',
        headerSubtitle: 'Official Division / District / Upazila Committee Roster',
        title:
          language === 'bn'
            ? 'কেন্দ্রীয় কার্যনির্বাহী পরিষদ ও এলাকাভিত্তিক রোস্টার'
            : 'Executive Committee & Regional Roster',
        metaRows: [
          [language === 'bn' ? 'মোট প্রদর্শিত সদস্য:' : 'Listed Officials:', String(filteredMembers.length)],
          [language === 'bn' ? 'অফিসিয়াল পোর্টাল:' : 'Registry:', 'https://blhrsf.bd']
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

  const renderMemberCard = (member: CommitteeMember) => (
    <div
      key={member.id}
      className="bg-white rounded-xl border border-neutral-200 p-5 shadow-xs hover:shadow-md hover:border-neutral-300 transition-all flex flex-col justify-between min-w-0"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200 truncate">
            {member.memberCode || `BLHRSF-CEC-${member.rank.toString().padStart(3, '0')}`}
          </span>

          <span className="text-[11px] font-semibold text-neutral-500 bg-neutral-50 px-2 py-0.5 rounded border border-neutral-200 flex-shrink-0">
            {language === 'bn' ? `ক্রম: #${member.rank}` : `Rank #${member.rank}`}
          </span>
        </div>

        <div className="flex items-start gap-3.5 min-w-0">
          {member.avatarUrl ? (
            <img
              src={member.avatarUrl}
              alt={member.name[language]}
              className="w-14 h-14 rounded-full object-cover border-2 border-neutral-200 flex-shrink-0 shadow-xs"
            />
          ) : (
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-base bg-gradient-to-br ${getAvatarGradient(member.rank)} flex-shrink-0 shadow-xs border border-white/10`}
            >
              {getAvatarInitials(member)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-neutral-900 leading-snug break-words">
              {member.name.bn}
            </h3>
            <p className="text-xs text-neutral-500 font-medium break-words">
              {member.name.en}
            </p>

            <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#c8102e]">
              <Award className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{member.designation.bn}</span>
            </div>
            <div className="text-[11px] text-neutral-500">{member.designation.en}</div>
          </div>
        </div>

        <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100 space-y-1.5 text-xs text-neutral-600">
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#c8102e] flex-shrink-0 mt-0.5" />
            <span className="break-words">{formatMemberLocationText(member, language)}</span>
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

      <div className="pt-3.5 mt-3.5 border-t border-neutral-100 flex items-center justify-between gap-2">
        <span className="text-[11px] text-neutral-400 capitalize truncate">
          {member.category.replace('_', ' ')}
        </span>

        <button
          onClick={() => onOpenMemberVerification(member)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c8102e] hover:text-[#a50d24] bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg border border-red-200 transition-colors cursor-pointer flex-shrink-0"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>{language === 'bn' ? 'ডিজিটাল কার্ড ও QR' : 'ID & QR'}</span>
        </button>
      </div>
    </div>
  );

  const renderMembersTable = (list: CommitteeMember[]) => (
    <div className="bg-white rounded-xl border border-neutral-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-neutral-100 text-neutral-700 font-bold border-b border-neutral-200">
              <th className="py-3 px-4">{language === 'bn' ? 'র‍্যাঙ্ক' : 'Rank'}</th>
              <th className="py-3 px-4">{language === 'bn' ? 'সদস্য কোড' : 'Code'}</th>
              <th className="py-3 px-4">{language === 'bn' ? 'নাম' : 'Name'}</th>
              <th className="py-3 px-4">{language === 'bn' ? 'পদবি' : 'Designation'}</th>
              <th className="py-3 px-4">{language === 'bn' ? 'বিভাগ / জেলা / উপজেলা' : 'Division / District / Upazila'}</th>
              <th className="py-3 px-4 text-right">{language === 'bn' ? 'ডিজিটাল কার্ড' : 'Verify'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {list.map((member) => (
              <tr key={member.id} className="hover:bg-neutral-50 transition-colors">
                <td className="py-3 px-4 font-mono font-bold text-neutral-600">#{member.rank}</td>
                <td className="py-3 px-4 font-mono font-bold text-[#c8102e] whitespace-nowrap">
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
                <td className="py-3 px-4 text-neutral-700">
                  {formatMemberLocationText(member, language)}
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => onOpenMemberVerification(member)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-800 hover:text-white bg-neutral-100 hover:bg-neutral-900 px-3 py-1.5 rounded border border-neutral-300 transition-colors cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'যাচাই' : 'Verify'}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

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
                <span>{language === 'bn' ? 'হোম' : 'Home'}</span>
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
              <span className="text-neutral-900 font-semibold">
                {language === 'bn' ? 'কার্যনির্বাহী পরিষদ' : 'Executive Committee'}
              </span>
            </div>

            <button
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'bn' ? 'মূল পেইজে ফিরে যান' : 'Back to Home'}</span>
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
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>
                  {language === 'bn'
                    ? 'বিভাগ • জেলা • উপজেলা / থানা ভিত্তিক সাংগঠনিক তালিকা'
                    : 'Division • District • Upazila / Thana Organized Council'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-editorial">
                কেন্দ্রীয় কার্যনির্বাহী পরিষদ ও লিগ্যাল এইড প্যানেল
              </h1>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                {language === 'bn'
                  ? 'বিভাগ, জেলা এবং উপজেলা/থানা অনুযায়ী সাজানো কার্যকরী কমিটির সকল সদস্যের তালিকা। নিচের ফিল্টার থেকে সহজেই নির্দিষ্ট এলাকার সদস্যদের খুঁজে নিন।'
                  : 'Browse Executive Committee officials organized by Division, District, and Upazila/Thana.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={onOpenMembershipApplication}
                className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{language === 'bn' ? 'সদস্যপদ আবেদন করুন' : 'Apply for Membership'}</span>
              </button>

              <button
                onClick={handlePrint}
                className="bg-white/10 hover:bg-white/20 text-white px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 border border-white/20 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{language === 'bn' ? 'প্রিন্ট রস্টার' : 'Print Roster'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Controls & Committee Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-neutral-200 shadow-xs space-y-4">
          {/* Row 1: Search, Group Mode Toggle, View Mode Toggle */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'bn'
                    ? 'নাম, পদবি, কোড, জেলা বা থানার নাম লিখুন...'
                    : 'Search name, title, code, district or upazila...'
                }
                className="w-full pl-10 pr-14 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2 text-xs text-neutral-400 hover:text-neutral-700 cursor-pointer"
                >
                  {language === 'bn' ? 'মুছুন' : 'Clear'}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
              {/* Group by Location Toggle */}
              <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-lg border border-neutral-200">
                <button
                  id="committee-group-location-btn"
                  type="button"
                  onClick={() => setGroupByLocation(true)}
                  className={`px-2.5 py-1.5 rounded flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    groupByLocation
                      ? 'bg-[#0a2540] text-white shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'এলাকাভিত্তিক ভাগ' : 'By Area'}</span>
                </button>
                <button
                  id="committee-group-flat-btn"
                  type="button"
                  onClick={() => setGroupByLocation(false)}
                  className={`px-2.5 py-1.5 rounded flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    !groupByLocation
                      ? 'bg-[#0a2540] text-white shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'সকল তালিকা' : 'Flat List'}</span>
                </button>
              </div>

              {/* Cards / Table Toggle */}
              <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-lg border border-neutral-200">
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  className={`p-1.5 rounded flex items-center gap-1 text-xs font-medium cursor-pointer ${
                    viewMode === 'cards' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                  title={language === 'bn' ? 'কার্ড ভিউ' : 'Card View'}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`p-1.5 rounded flex items-center gap-1 text-xs font-medium cursor-pointer ${
                    viewMode === 'table' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                  title={language === 'bn' ? 'টেবিল ভিউ' : 'Table View'}
                >
                  <TableIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: Cascading Division -> District -> Upazila / Thana Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 pt-3 border-t border-neutral-100">
            <div>
              <label htmlFor="committee-filter-division" className="block text-[11px] font-bold text-neutral-600 mb-1">
                {language === 'bn' ? '১. বিভাগ (Division)' : '1. Division'}
              </label>
              <select
                id="committee-filter-division"
                value={selectedDivision}
                onChange={(e) => handleDivisionChange(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-xs bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#0a2540]"
              >
                <option value="all">
                  {language === 'bn'
                    ? `সকল বিভাগ (${effectiveMembers.length})`
                    : `All Divisions (${effectiveMembers.length})`}
                </option>
                {BANGLADESH_DIVISIONS.map((div) => {
                  const count = divisionCounts.get(div.value) || 0;
                  return (
                    <option key={div.value} value={div.value}>
                      {language === 'bn' ? `${div.bn} বিভাগ` : `${div.en} Division`} ({count})
                    </option>
                  );
                })}
                {(divisionCounts.get(UNASSIGNED_KEY) || 0) > 0 && (
                  <option value={UNASSIGNED_KEY}>
                    {language === 'bn' ? 'অনির্ধারিত বিভাগ' : 'Unassigned'} ({divisionCounts.get(UNASSIGNED_KEY)})
                  </option>
                )}
              </select>
            </div>

            <div>
              <label htmlFor="committee-filter-district" className="block text-[11px] font-bold text-neutral-600 mb-1">
                {language === 'bn' ? '২. জেলা (District)' : '2. District'}
              </label>
              <select
                id="committee-filter-district"
                value={selectedDistrict}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-xs bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#0a2540]"
              >
                <option value="all">
                  {language === 'bn' ? 'সকল জেলা' : 'All Districts'}
                </option>
                {districtOptions.map((dist) => (
                  <option key={dist.key} value={dist.key}>
                    {dist.label} ({dist.count})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="committee-filter-upazila" className="block text-[11px] font-bold text-neutral-600 mb-1">
                {language === 'bn' ? '৩. উপজেলা / থানা (Upazila)' : '3. Upazila / Thana'}
              </label>
              <select
                id="committee-filter-upazila"
                value={selectedUpazila}
                onChange={(e) => setSelectedUpazila(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-xs bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#0a2540]"
              >
                <option value="all">
                  {language === 'bn' ? 'সকল উপজেলা / থানা' : 'All Upazilas / Thanas'}
                </option>
                {upazilaOptions.map((upz) => (
                  <option key={upz.key} value={upz.key}>
                    {upz.label} ({upz.count})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#c8102e] bg-red-50 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'ফিল্টার রিসেট' : 'Reset Filters'}</span>
                </button>
              ) : (
                <div className="w-full px-3 py-2 rounded-lg text-xs bg-neutral-50 border border-neutral-200 text-neutral-600 flex items-center justify-between">
                  <span>{language === 'bn' ? 'মোট প্রদর্শিত:' : 'Showing:'}</span>
                  <span className="font-bold text-neutral-900">
                    {filteredMembers.length} {language === 'bn' ? 'জন' : 'members'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Row 3: Rank/Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none pt-2 border-t border-neutral-100">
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
        </div>

        {/* Members Roster View */}
        {filteredMembers.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-neutral-500">
            <Users className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-neutral-700">
              {language === 'bn' ? 'নির্বাচিত এলাকায় কোনো সদস্য পাওয়া যায়নি' : 'No members found in the selected area'}
            </p>
            <p className="text-xs text-neutral-400 mt-1">
              {language === 'bn'
                ? 'অন্য বিভাগ, জেলা বা উপজেলা নির্বাচন করুন অথবা ফিল্টার রিসেট করুন।'
                : 'Try selecting another division, district, or upazila, or reset filters.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-neutral-900 text-white hover:bg-black cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'সকল সদস্য দেখুন' : 'Show All Members'}</span>
              </button>
            )}
          </div>
        ) : groupByLocation ? (
          /* HIERARCHICAL DIVISION -> DISTRICT -> UPAZILA/THANA GROUPED VIEW */
          <div className="space-y-8" data-testid="committee-grouped-hierarchy">
            {groupedByLocation.map((divGroup) => (
              <section key={divGroup.key} className="space-y-5">
                {/* Division Header */}
                <div className="bg-[#0a2540] text-white rounded-xl px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-5 h-5 text-amber-400 flex-shrink-0" />
                    <h2 className="text-base sm:text-lg font-bold tracking-tight">
                      {divGroup.label}
                    </h2>
                  </div>
                  <div className="text-xs text-neutral-200 font-medium">
                    {language === 'bn'
                      ? `${divGroup.totalDistricts} টি জেলা • ${divGroup.totalMembers} জন সদস্য`
                      : `${divGroup.totalDistricts} District(s) • ${divGroup.totalMembers} Member(s)`}
                  </div>
                </div>

                {/* Districts inside Division */}
                <div className="space-y-6 pl-0 sm:pl-3">
                  {divGroup.districts.map((distGroup) => (
                    <div key={`${divGroup.key}-${distGroup.key}`} className="space-y-4">
                      {/* District Header */}
                      <div className="bg-neutral-100 border-l-4 border-[#c8102e] rounded-r-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-neutral-900">
                          {distGroup.label}
                        </h3>
                        <span className="text-xs font-semibold text-neutral-600">
                          {language === 'bn'
                            ? `${distGroup.upazilas.length} টি উপজেলা/থানা • ${distGroup.totalMembers} জন`
                            : `${distGroup.upazilas.length} Upazila/Thana • ${distGroup.totalMembers} Member(s)`}
                        </span>
                      </div>

                      {/* Upazilas / Thanas inside District */}
                      <div className="space-y-5 pl-0 sm:pl-4">
                        {distGroup.upazilas.map((upzGroup) => (
                          <div key={`${divGroup.key}-${distGroup.key}-${upzGroup.key}`} className="space-y-3">
                            {/* Upazila / Thana Header */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-neutral-200">
                              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-neutral-800">
                                <MapPin className="w-4 h-4 text-[#c8102e] flex-shrink-0" />
                                <span>
                                  {language === 'bn'
                                    ? `উপজেলা / থানা: ${upzGroup.label}`
                                    : `Upazila / Thana: ${upzGroup.label}`}
                                </span>
                              </div>
                              <span className="text-[11px] font-semibold text-neutral-500">
                                {language === 'bn'
                                  ? `${upzGroup.members.length} জন সদস্য`
                                  : `${upzGroup.members.length} member(s)`}
                              </span>
                            </div>

                            {viewMode === 'cards' ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {upzGroup.members.map(renderMemberCard)}
                              </div>
                            ) : (
                              renderMembersTable(upzGroup.members)
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : viewMode === 'cards' ? (
          /* FLAT GRID VIEW */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMembers.map(renderMemberCard)}
          </div>
        ) : (
          /* FLAT TABLE VIEW */
          renderMembersTable(filteredMembers)
        )}
      </div>
    </div>
  );
};
