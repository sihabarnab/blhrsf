import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  PhoneCall, 
  Mail, 
  Search, 
  UserCheck, 
  Home, 
  ChevronRight, 
  ArrowLeft,
  ShieldCheck,
  Phone
} from 'lucide-react';
import { Language, BangladeshDivision, BranchOffice } from '../types';
import { sampleBranches } from '../data/lawyersAndBranches';

interface BranchesPageProps {
  language: Language;
  onNavigate: (route: string) => void;
}

export const BranchesPage: React.FC<BranchesPageProps> = ({
  language,
  onNavigate
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivision, setSelectedDivision] = useState<BangladeshDivision | 'all'>('all');

  const divisions: { id: BangladeshDivision | 'all'; label: string }[] = [
    { id: 'all', label: 'সকল বিভাগ (৬৪ জেলা)' },
    { id: 'Dhaka', label: 'ঢাকা বিভাগ' },
    { id: 'Chattogram', label: 'চট্টগ্রাম বিভাগ' },
    { id: 'Rajshahi', label: 'রাজশাহী বিভাগ' },
    { id: 'Khulna', label: 'খুলনা বিভাগ' },
    { id: 'Barishal', label: 'বরিশাল বিভাগ' },
    { id: 'Sylhet', label: 'সিলেট বিভাগ' },
    { id: 'Rangpur', label: 'রংপুর বিভাগ' },
    { id: 'Mymensingh', label: 'ময়মনসিংহ বিভাগ' },
  ];

  const filteredBranches = sampleBranches.filter((b) => {
    const matchesDiv = selectedDivision === 'all' || b.division === selectedDivision;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesDiv;

    return matchesDiv && (
      b.district.toLowerCase().includes(query) ||
      b.name.bn.toLowerCase().includes(query) ||
      b.coordinator.name.toLowerCase().includes(query) ||
      b.leadAdvocate.toLowerCase().includes(query)
    );
  });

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
            <span className="text-neutral-900 font-semibold">শাখা ও আঞ্চলিক কার্যালয় নেটওয়ার্ক</span>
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
            <Building2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>সারাদেশব্যাপী ৬৪ জেলার বিস্তৃত লিগ্যাল সাপোর্ট নেটওয়ার্ক</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-editorial">
            বিভাগীয় ও জেলা শাখা কার্যালয় ডিরেক্টরি
          </h1>
          <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
            প্রত্যন্ত অঞ্চলের দরিদ্র ও নির্যাতিত মানুষের তাৎক্ষণিক মানবাধিকার সুরক্ষা নিশ্চিত করতে স্থানীয় জেলা আদালত কেন্দ্রিক শাখা কার্যালয় ও সমন্বয়ক সেল।
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Search & Division Filters */}
        <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="জেলা, সমন্বয়ক বা আইনজীবীর নাম দিয়ে খুঁজুন..."
              className="w-full pl-10 pr-4 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            {divisions.map((div) => (
              <button
                key={div.id}
                onClick={() => setSelectedDivision(div.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedDivision === div.id
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {div.label}
              </button>
            ))}
          </div>
        </div>

        {/* Branches Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBranches.map((branch) => (
            <div 
              key={branch.id}
              className="bg-white rounded-xl border border-neutral-200 p-5 shadow-xs hover:shadow-md hover:border-neutral-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-900 bg-neutral-100 px-2.5 py-0.5 rounded border border-neutral-200">
                    {branch.district} জেলা
                  </span>
                  <span className="text-[11px] font-semibold text-neutral-500">
                    {branch.division} বিভাগ
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-neutral-900">
                    {branch.name.bn}
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0 mt-0.5" />
                    <span>{branch.address.bn}</span>
                  </p>
                </div>

                <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100 space-y-2 text-xs">
                  <div>
                    <span className="text-neutral-500 block text-[11px]">জেলা সমন্বয়ক:</span>
                    <strong className="text-neutral-900">{branch.coordinator.name}</strong>
                    <div className="text-neutral-600 font-mono text-[11px] mt-0.5">{branch.coordinator.phone}</div>
                  </div>

                  <div className="pt-1.5 border-t border-neutral-200">
                    <span className="text-neutral-500 block text-[11px]">প্যানেল প্রধান আইনজীবী:</span>
                    <strong className="text-neutral-800">{branch.leadAdvocate}</strong>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-neutral-100 flex items-center justify-between">
                <a 
                  href={`tel:${branch.hotline}`}
                  className="text-xs font-bold text-[#c8102e] hover:text-[#a50d24] flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span className="font-mono">{branch.hotline}</span>
                </a>

                <button
                  onClick={() => onNavigate('/legal-aid')}
                  className="text-[11px] font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 px-2.5 py-1 rounded cursor-pointer"
                >
                  আইনি সহায়তা নিন
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
