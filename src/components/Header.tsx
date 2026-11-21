import React, { useState } from 'react';
import { 
  Scale, 
  PhoneCall, 
  Globe, 
  Search, 
  Menu, 
  X, 
  ShieldAlert, 
  Gavel, 
  FileText, 
  HeartHandshake, 
  Layers,
  ChevronDown,
  Building2,
  BookmarkCheck,
  AlertTriangle,
  Users,
  QrCode,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import { Language, HumanRightsTopic } from '../types';
import { translations } from '../data/translations';
import { OfficialLogo } from './OfficialLogo';

interface HeaderProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  onOpenLegalAid: () => void;
  onOpenViolationReport: () => void;
  onOpenCaseTracker: () => void;
  onOpenDonate: () => void;
  onOpenSearch: () => void;
  onOpenBranches: () => void;
  onOpenPublications: () => void;
  onOpenCommittee: () => void;
  onOpenAbout: () => void;
  onOpenMemberVerification?: () => void;
  onOpenAdminDashboard?: () => void;
  onOpenMembershipApplication?: () => void;
  onSelectTopic: (topic: HumanRightsTopic | 'all') => void;
  activeTopic: HumanRightsTopic | 'all';
  currentRoute?: string;
  onNavigate?: (route: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  setLanguage,
  onOpenLegalAid,
  onOpenViolationReport,
  onOpenCaseTracker,
  onOpenDonate,
  onOpenSearch,
  onOpenBranches,
  onOpenPublications,
  onOpenCommittee,
  onOpenAbout,
  onOpenMemberVerification,
  onOpenAdminDashboard,
  onOpenMembershipApplication,
  onSelectTopic,
  activeTopic,
  currentRoute = '/',
  onNavigate
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [issuesDropdownOpen, setIssuesDropdownOpen] = useState(false);
  const t = translations[language];

  const topicsList: { key: HumanRightsTopic; name: string }[] = [
    { key: 'freedom_of_speech', name: t.topics.freedom_of_speech },
    { key: 'women_and_children', name: t.topics.women_and_children },
    { key: 'extrajudicial_justice', name: t.topics.extrajudicial_justice },
    { key: 'minority_rights', name: t.topics.minority_rights },
    { key: 'labor_rights', name: t.topics.labor_rights },
    { key: 'digital_security', name: t.topics.digital_security },
    { key: 'environmental_justice', name: t.topics.environmental_justice },
    { key: 'refugee_and_border', name: t.topics.refugee_and_border },
    { key: 'prison_reform', name: t.topics.prison_reform },
    { key: 'legal_aid_access', name: t.topics.legal_aid_access },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200 shadow-sm">
      {/* Top Utility Bar (Sleek High-Impact Style) */}
      <div className="bg-[#121212] text-white py-1.5 px-3 sm:px-6 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-y-1.5 gap-x-3">
          {/* Emergency Hotline (Slightly smaller font size as requested) */}
          <div className="flex items-center gap-1.5 bg-[#c8102e] hover:bg-[#b00d28] transition-colors px-2.5 py-1 rounded text-[11px] sm:text-xs font-medium text-white shadow-xs">
            <PhoneCall className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-pulse flex-shrink-0" />
            <span className="tracking-tight sm:tracking-normal font-sans">
              {t.hotlineBanner} <strong className="font-semibold">{t.hotlineNumber}</strong>
            </span>
          </div>

          {/* Right utility buttons: Member QR, Member Apply, Case Tracker, Language Toggle, Donate */}
          <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs flex-wrap">
            {/* Member QR ID */}
            <button 
              id="header-member-verify-btn"
              onClick={() => onOpenMemberVerification && onOpenMemberVerification()}
              className="flex items-center gap-1 text-neutral-200 hover:text-white transition-colors cursor-pointer py-0.5"
              title={language === 'bn' ? 'সদস্য ডিজিটাল আইডি ও কিউআর কোড ভেরিফিকেশন' : 'Member Digital ID & QR Verification'}
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-medium text-emerald-300 hover:text-emerald-200">
                {language === 'bn' ? 'সদস্য QR আইডি' : 'Member QR'}
              </span>
            </button>

            <span className="text-neutral-600">|</span>

            {/* Member Apply */}
            <button 
              id="header-member-apply-btn"
              onClick={() => {
                if (onNavigate) {
                  onNavigate('/apply-membership');
                } else if (onOpenMembershipApplication) {
                  onOpenMembershipApplication();
                }
              }}
              className="flex items-center gap-1 text-neutral-200 hover:text-white transition-colors cursor-pointer py-0.5"
              title={language === 'bn' ? 'কমিটি সদস্যপদ ও প্যানেল অন্তর্ভুক্তি আবেদন' : 'Apply for Committee / Panel Membership'}
            >
              <UserPlus className="w-3.5 h-3.5 text-amber-400" />
              <span className={`font-medium hover:text-amber-200 ${currentRoute === '/apply-membership' ? 'text-white underline font-bold' : 'text-amber-300'}`}>
                {language === 'bn' ? 'সদস্যপদ আবেদন' : 'Join Committee'}
              </span>
            </button>

            <span className="text-neutral-600">|</span>

            {/* Case Tracking */}
            <button 
              id="header-track-case-btn"
              onClick={() => {
                if (onNavigate) {
                  onNavigate('/tracker');
                } else {
                  onOpenCaseTracker();
                }
              }}
              className="flex items-center gap-1 text-neutral-200 hover:text-white transition-colors cursor-pointer py-0.5"
            >
              <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" />
              <span className={`font-medium ${currentRoute === '/tracker' ? 'text-amber-300 font-bold underline' : ''}`}>
                {t.nav.trackCase}
              </span>
            </button>

            <span className="text-neutral-600">|</span>

            {/* Language Toggle */}
            <div className="flex items-center bg-neutral-800 rounded p-0.5 border border-neutral-700">
              <button 
                id="header-lang-bn"
                onClick={() => setLanguage('bn')}
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium transition-all ${
                  language === 'bn' ? 'bg-[#c8102e] text-white shadow-xs' : 'text-neutral-300 hover:text-white'
                }`}
              >
                বাংলা
              </button>
              <button 
                id="header-lang-en"
                onClick={() => setLanguage('en')}
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium transition-all ${
                  language === 'en' ? 'bg-[#c8102e] text-white shadow-xs' : 'text-neutral-300 hover:text-white'
                }`}
              >
                English
              </button>
            </div>

            {/* Quick Donate */}
            <button 
              id="header-quick-donate-btn"
              onClick={onOpenDonate}
              className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-2.5 sm:px-3 py-0.5 sm:py-1 rounded font-semibold text-[11px] sm:text-xs transition-colors flex items-center gap-1 shadow-sm"
            >
              <HeartHandshake className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>{t.nav.donate}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Branding & Navigation Container (Single Sleek Bar) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between py-2.5">
          {/* Logo & Brand Identity (Compact & Professional) */}
          <div className="flex items-center gap-3">
            <div 
              className="relative flex-shrink-0 cursor-pointer" 
              onClick={() => {
                if (onNavigate) onNavigate('/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <OfficialLogo className="w-10 h-10 sm:w-11 sm:h-11 hover:scale-105 transition-transform" />
              <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>

            <div className="max-w-[260px] sm:max-w-xs md:max-w-sm flex flex-col justify-center">
              <div 
                className="flex items-baseline cursor-pointer"
                onClick={() => {
                  if (onNavigate) onNavigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span className="text-[14px] sm:text-[15px] font-black tracking-tight text-[#c8102e] font-serif leading-none">
                  BLHRSF
                </span>
              </div>
              <h1 className="text-[10px] sm:text-[11px] font-bold text-neutral-800 leading-snug tracking-tight mt-0.5 line-clamp-1">
                {t.orgName}
              </h1>
              <p className="text-[8.5px] sm:text-[9.5px] text-neutral-500 leading-snug tracking-tight hidden md:block truncate">
                {t.tagline}
              </p>
            </div>
          </div>

          {/* Primary 3 Nav Items (Home, About, Members - Direct in Header Row) */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {/* 1. Home */}
            <button
              id="header-nav-home"
              onClick={() => {
                onSelectTopic('all');
                if (onNavigate) onNavigate('/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-2.5 lg:px-3 py-1.5 rounded-md transition-all whitespace-nowrap text-xs font-bold ${
                currentRoute === '/' && activeTopic === 'all'
                  ? 'bg-neutral-100 text-[#c8102e] shadow-xs' 
                  : 'text-neutral-700 hover:text-[#c8102e] hover:bg-neutral-50'
              }`}
            >
              {language === 'bn' ? 'হোম' : 'Home'}
            </button>

            {/* 2. About */}
            <button
              id="header-nav-about"
              onClick={() => onNavigate ? onNavigate('/about') : onOpenAbout()}
              className={`px-2.5 lg:px-3 py-1.5 rounded-md transition-all whitespace-nowrap text-xs font-bold ${
                currentRoute === '/about'
                  ? 'bg-neutral-100 text-[#c8102e] shadow-xs'
                  : 'text-neutral-700 hover:text-[#c8102e] hover:bg-neutral-50'
              }`}
            >
              {language === 'bn' ? 'আমাদের পরিচিতি' : 'About'}
            </button>

            {/* 3. Member */}
            <button
              id="header-nav-committee"
              onClick={() => onNavigate ? onNavigate('/committee') : onOpenCommittee()}
              className={`px-2.5 lg:px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 whitespace-nowrap text-xs font-bold ${
                currentRoute === '/committee'
                  ? 'bg-neutral-100 text-[#c8102e] shadow-xs'
                  : 'text-neutral-700 hover:text-[#c8102e] hover:bg-neutral-50'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-amber-600" />
              <span>{language === 'bn' ? 'কার্যকরী কমিটি ও সদস্য' : 'Members'}</span>
            </button>
          </nav>

          {/* Action CTAs in Header (HRW Style high-visibility buttons) */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              id="header-legal-aid-btn"
              onClick={() => onNavigate ? onNavigate('/legal-aid') : onOpenLegalAid()}
              className="flex items-center gap-1.5 bg-neutral-900 hover:bg-black text-white px-2.5 sm:px-3 py-1.5 rounded text-xs font-bold transition-colors border border-neutral-800 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Gavel className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'bn' ? 'আইনি সহায়তা' : 'Legal Aid'}</span>
            </button>

            <button
              id="header-report-violation-btn"
              onClick={() => onNavigate ? onNavigate('/legal-aid') : onOpenViolationReport()}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-neutral-950 px-2.5 sm:px-3 py-1.5 rounded text-xs font-bold transition-colors shadow-sm cursor-pointer whitespace-nowrap"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-neutral-950" />
              <span>{language === 'bn' ? 'লঙ্ঘন রিপোর্ট' : 'Report Abuse'}</span>
            </button>

            <button
              id="header-search-btn"
              onClick={onOpenSearch}
              className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded border border-neutral-200 transition-colors"
              title="Search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Menu & Search Button (< md) */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              id="header-mobile-search-btn"
              onClick={onOpenSearch}
              className="p-1.5 text-neutral-700 hover:bg-neutral-100 rounded border border-neutral-200"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              id="header-mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-neutral-800 hover:bg-neutral-100 rounded border border-neutral-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-3 shadow-lg max-h-[80vh] overflow-y-auto">
          {/* Quick Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-neutral-200">
            <button
              onClick={() => {
                if (onNavigate) onNavigate('/legal-aid');
                else onOpenLegalAid();
                setMobileMenuOpen(false);
              }}
              className="w-full bg-neutral-900 text-white py-2.5 px-3 rounded text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Gavel className="w-4 h-4 text-amber-400" />
              <span>{language === 'bn' ? 'আইনি সহায়তা' : 'Legal Aid'}</span>
            </button>

            <button
              onClick={() => {
                if (onNavigate) onNavigate('/legal-aid');
                else onOpenViolationReport();
                setMobileMenuOpen(false);
              }}
              className="w-full bg-[#c8102e] text-white py-2.5 px-3 rounded text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>{language === 'bn' ? 'লঙ্ঘন রিপোর্ট' : 'Report Abuse'}</span>
            </button>
          </div>

          <div className="space-y-1">
            {/* 1. Home */}
            <button
              onClick={() => {
                onSelectTopic('all');
                if (onNavigate) onNavigate('/');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 text-sm font-bold rounded-lg flex items-center justify-between ${
                currentRoute === '/' && activeTopic === 'all'
                  ? 'bg-neutral-100 text-[#c8102e]'
                  : 'text-neutral-800 hover:bg-neutral-50'
              }`}
            >
              <span>{language === 'bn' ? 'হোম' : 'Home'}</span>
            </button>

            {/* 2. About */}
            <button
              onClick={() => {
                if (onNavigate) onNavigate('/about');
                else onOpenAbout();
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 text-sm font-bold rounded-lg flex items-center justify-between ${
                currentRoute === '/about' ? 'bg-neutral-100 text-[#c8102e]' : 'text-neutral-800 hover:bg-neutral-50'
              }`}
            >
              <span>{language === 'bn' ? 'আমাদের পরিচিতি' : 'About'}</span>
            </button>

            {/* 3. Member */}
            <button
              onClick={() => {
                if (onNavigate) onNavigate('/committee');
                else onOpenCommittee();
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 text-sm font-bold rounded-lg flex items-center justify-between ${
                currentRoute === '/committee' ? 'bg-neutral-100 text-[#c8102e]' : 'text-neutral-800 hover:bg-neutral-50'
              }`}
            >
              <span>{language === 'bn' ? 'কার্যকরী কমিটি ও সদস্যবৃন্দ' : 'Members'}</span>
              <Users className="w-4 h-4 text-amber-600" />
            </button>

            {/* Quick Actions in Mobile */}
            <div className="pt-2 border-t border-neutral-100 space-y-1">
              <button
                onClick={() => {
                  if (onNavigate) onNavigate('/tracker');
                  else onOpenCaseTracker();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 rounded flex items-center justify-between"
              >
                <span>{t.nav.trackCase}</span>
                <BookmarkCheck className="w-4 h-4 text-amber-500" />
              </button>

              <button
                onClick={() => {
                  if (onNavigate) onNavigate('/apply-membership');
                  else if (onOpenMembershipApplication) onOpenMembershipApplication();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 rounded flex items-center justify-between"
              >
                <span>{language === 'bn' ? 'সদস্যপদ আবেদন' : 'Apply for Membership'}</span>
                <UserPlus className="w-4 h-4 text-amber-600" />
              </button>

              <button
                onClick={() => {
                  if (onNavigate) onNavigate('/contact');
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs font-semibold rounded flex items-center justify-between ${
                  currentRoute === '/contact' ? 'bg-neutral-100 text-[#c8102e] font-bold' : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span>{language === 'bn' ? 'যোগাযোগ ও সচিবালয়' : 'Contact & Secretariat'}</span>
                <span className="text-[10px] bg-red-100 text-[#c8102e] px-1.5 py-0.2 rounded font-bold">২৪/৭</span>
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-neutral-200">
            <div className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">
              {language === 'bn' ? 'মানবাধিকারের বিষয়সমূহ' : 'Human Rights Topics'}
            </div>
            <div className="grid grid-cols-1 gap-1">
              {topicsList.slice(0, 6).map((item) => (
                <button
                  key={item.key}
                  onClick={() => {
                    onSelectTopic(item.key);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs text-neutral-700 hover:bg-neutral-100 rounded flex items-center justify-between"
                >
                  <span>{item.name}</span>
                  {activeTopic === item.key && <span className="w-2 h-2 rounded-full bg-[#c8102e]"></span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
