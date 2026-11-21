import React, { useState } from 'react';
import { 
  X, 
  Building2, 
  MapPin, 
  PhoneCall, 
  Mail, 
  Gavel, 
  Award, 
  Users, 
  Search,
  ExternalLink
} from 'lucide-react';
import { BangladeshDivision, Language } from '../types';
import { sampleBranches, samplePanelAdvocates } from '../data/lawyersAndBranches';
import { translations } from '../data/translations';

interface BranchDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const BranchDirectoryModal: React.FC<BranchDirectoryModalProps> = ({
  isOpen,
  onClose,
  language
}) => {
  const [activeTab, setActiveTab] = useState<'branches' | 'lawyers'>('branches');
  const [selectedDivision, setSelectedDivision] = useState<BangladeshDivision | 'all'>('all');
  const [searchFilter, setSearchFilter] = useState('');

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

  const filteredBranches = sampleBranches.filter(b => {
    const matchDiv = selectedDivision === 'all' || b.division === selectedDivision;
    const matchSearch = searchFilter === '' || 
      b.district.toLowerCase().includes(searchFilter.toLowerCase()) ||
      b.name[language].toLowerCase().includes(searchFilter.toLowerCase()) ||
      b.coordinator.name.toLowerCase().includes(searchFilter.toLowerCase());
    return matchDiv && matchSearch;
  });

  const filteredLawyers = samplePanelAdvocates.filter(l => {
    const matchDiv = selectedDivision === 'all' || l.division === selectedDivision;
    const matchSearch = searchFilter === '' || 
      l.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      l.specialization[language].toLowerCase().includes(searchFilter.toLowerCase()) ||
      l.district.toLowerCase().includes(searchFilter.toLowerCase());
    return matchDiv && matchSearch;
  });

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-neutral-200 flex flex-col justify-between">
        {/* Header */}
        <div className="p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-900 text-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500 text-neutral-950">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold font-editorial">
                {language === 'bn' ? 'বিভাগীয় ও জেলা শাখা নেটওয়ার্ক এবং আইনজীবী প্যানেল' : 'Divisional & District Network and Legal Panel'}
              </h3>
              <p className="text-xs text-neutral-300">
                {language === 'bn' ? '৬৪টি জেলায় বিএলএইচআরএসএফ-এর সক্রিয় সমন্বয় ও আইনি সেবা কেন্দ্র' : 'BLHRSF nationwide active branch offices and certified panel advocates'}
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

        {/* Tab switcher & Search Bar */}
        <div className="p-6 pb-2 border-b border-neutral-200 bg-neutral-50 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex bg-neutral-200 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('branches')}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                  activeTab === 'branches' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {language === 'bn' ? 'বিভাগীয় ও জেলা কার্যালয় (৮)' : 'Branch Offices (8)'}
              </button>
              <button
                onClick={() => setActiveTab('lawyers')}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                  activeTab === 'lawyers' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {language === 'bn' ? 'প্যানেল আইনজীবী ডিরেক্টরি' : 'Panel Advocates (520+)'}
              </button>
            </div>

            {/* Division dropdown filter */}
            <select
              value={selectedDivision}
              onChange={(e) => setSelectedDivision(e.target.value as any)}
              className="text-xs bg-white border border-neutral-300 text-neutral-800 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#c8102e]"
            >
              <option value="all">{language === 'bn' ? 'সকল বিভাগ' : 'All Divisions'}</option>
              <option value="Dhaka">{t.divisions.Dhaka}</option>
              <option value="Chattogram">{t.divisions.Chattogram}</option>
              <option value="Rajshahi">{t.divisions.Rajshahi}</option>
              <option value="Khulna">{t.divisions.Khulna}</option>
              <option value="Barishal">{t.divisions.Barishal}</option>
              <option value="Sylhet">{t.divisions.Sylhet}</option>
              <option value="Rangpur">{t.divisions.Rangpur}</option>
              <option value="Mymensingh">{t.divisions.Mymensingh}</option>
            </select>
          </div>

          <div className="relative">
            <input 
              type="text"
              placeholder={language === 'bn' ? 'জেলা, আইনজীবী বা কর্মকর্তার নাম দিয়ে খুঁজুন...' : 'Search by district, lawyer or coordinator...'}
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white rounded-lg border border-neutral-300 focus:outline-none focus:border-[#c8102e]"
            />
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Content list */}
        <div className="p-6">
          {activeTab === 'branches' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBranches.map(branch => (
                <div key={branch.id} className="bg-white border border-neutral-200 rounded-xl p-4 shadow-2xs hover:border-neutral-300 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#c8102e] bg-red-50 px-2 py-0.5 rounded border border-red-100">
                        {t.divisions[branch.division]}
                      </span>
                      <h4 className="text-sm font-bold text-neutral-900 mt-1">
                        {branch.name[language]}
                      </h4>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-600 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0 mt-0.5" />
                    <span>{branch.address[language]}</span>
                  </p>

                  <div className="bg-neutral-50 p-2.5 rounded-lg border border-neutral-100 text-xs space-y-1">
                    <div className="text-neutral-700">
                      <strong>{branch.coordinator.role[language]}:</strong> {branch.coordinator.name}
                    </div>
                    <div className="text-neutral-700">
                      <strong>{language === 'bn' ? 'লিড আইনজীবী:' : 'Lead Advocate:'}</strong> {branch.leadAdvocate}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-xs font-semibold">
                    <a href={`tel:${branch.hotline}`} className="text-[#c8102e] hover:underline flex items-center gap-1">
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{branch.hotline}</span>
                    </a>
                    <a href={`mailto:${branch.email}`} className="text-neutral-600 hover:text-neutral-900 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      <span>{branch.email}</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredLawyers.map(lawyer => (
                <div key={lawyer.id} className="bg-white border border-neutral-200 rounded-xl p-4 shadow-2xs hover:border-amber-400 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded">
                        {lawyer.court}
                      </span>
                      <h4 className="text-sm font-bold text-neutral-900 mt-1 flex items-center gap-1.5">
                        <Gavel className="w-4 h-4 text-amber-500" />
                        {lawyer.name}
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded">
                      {lawyer.experienceYears}+ {language === 'bn' ? 'বছরের অভিজ্ঞতা' : 'Years Exp'}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-600">
                    <strong>{language === 'bn' ? 'বিশেষজ্ঞতা:' : 'Specialization:'}</strong> {lawyer.specialization[language]}
                  </p>

                  <div className="text-xs text-neutral-500">
                    <strong>{language === 'bn' ? 'চেম্বার:' : 'Chamber:'}</strong> {lawyer.chamber[language]}
                  </div>

                  <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs">
                    <span className="text-emerald-700 font-bold">
                      {lawyer.proBonoCasesHandled}+ {language === 'bn' ? 'টি প্রো-বোনো মামলা পরিচালনা' : 'Pro-bono cases'}
                    </span>
                    <span className="text-neutral-400 font-medium">
                      {lawyer.district}, {t.divisions[lawyer.division]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
