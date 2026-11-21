import React, { useState } from 'react';
import { 
  Scale, 
  PhoneCall, 
  Mail, 
  MapPin, 
  Globe, 
  ShieldCheck, 
  CheckCircle2, 
  Send,
  Building2,
  ExternalLink,
  UserPlus
} from 'lucide-react';
import { Language, HumanRightsTopic } from '../types';
import { translations } from '../data/translations';
import { OfficialLogo } from './OfficialLogo';

interface FooterProps {
  language: Language;
  onOpenLegalAid: () => void;
  onOpenViolationReport: () => void;
  onOpenCaseTracker: () => void;
  onOpenBranches: () => void;
  onOpenPublications: () => void;
  onOpenCommittee: () => void;
  onOpenAbout: () => void;
  onOpenDonate: () => void;
  onOpenAdminDashboard?: () => void;
  onOpenMembershipApplication?: () => void;
  onSelectTopic: (topic: HumanRightsTopic) => void;
  currentRoute?: string;
  onNavigate?: (route: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  language,
  onOpenLegalAid,
  onOpenViolationReport,
  onOpenCaseTracker,
  onOpenBranches,
  onOpenPublications,
  onOpenCommittee,
  onOpenAbout,
  onOpenDonate,
  onOpenAdminDashboard,
  onOpenMembershipApplication,
  onSelectTopic,
  currentRoute = '/',
  onNavigate
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const t = translations[language];
  const f = t.footer;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterSubscribed(true);
    setTimeout(() => {
      setNewsletterEmail('');
    }, 3000);
  };

  return (
    <footer className="bg-[#101214] text-neutral-300 border-t border-neutral-800 text-xs font-sans-ui">
      {/* Top Banner inside Footer */}
      <div className="bg-[#181a1d] border-b border-neutral-800 py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#c8102e] flex items-center justify-center text-white flex-shrink-0">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white font-editorial">
                {t.orgName} ({t.portalUrl})
              </h4>
              <p className="text-xs text-neutral-400">
                {t.oldDomainNotice}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => onNavigate ? onNavigate('/legal-aid') : onOpenLegalAid()}
              className="bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-2 rounded-lg text-xs font-bold border border-neutral-700 transition-colors cursor-pointer"
            >
              {language === 'bn' ? 'আইনি সহায়তা ফর্ম' : 'Legal Aid Request'}
            </button>
            <button
              onClick={() => onNavigate ? onNavigate('/legal-aid') : onOpenViolationReport()}
              className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors shadow-sm cursor-pointer"
            >
              {language === 'bn' ? 'লঙ্ঘন অভিযোগ করুন' : 'Report Human Rights Abuse'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Col 1 & 2: About & Legal status */}
          <div className="lg:col-span-2 space-y-4">
            <div 
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => {
                if (onNavigate) onNavigate('/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <OfficialLogo className="w-11 h-11 flex-shrink-0" />
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black font-serif text-[#c8102e]">BLHRSF</span>
                  <span className="text-xs text-neutral-400 font-mono">blhrsf.bd</span>
                </div>
                <div className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">
                  {language === 'bn' ? 'বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন' : 'Bangladesh Legal & Human Rights Services Foundation'}
                </div>
              </div>
            </div>

            <p className="text-neutral-400 leading-relaxed text-xs">
              {f.aboutText}
            </p>

            <div className="bg-neutral-900 p-3 rounded-lg border border-neutral-800 space-y-1.5 text-[11px] text-neutral-300">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>{f.regInfo}</span>
              </div>
              <p className="text-neutral-300 flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0 mt-0.5" />
                <span>{f.headOffice}</span>
              </p>
              <p className="text-neutral-300 font-mono flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>{f.phone}</span>
              </p>
              <p className="text-neutral-300 font-mono flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>{f.email}</span>
              </p>
            </div>
          </div>

          {/* Col 3: Key Links */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider border-b border-neutral-800 pb-2">
              {f.quickLinks}
            </h5>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <button 
                  onClick={() => onNavigate ? onNavigate('/about') : onOpenAbout()} 
                  className={`hover:text-white transition-colors ${currentRoute === '/about' ? 'text-[#c8102e] font-bold' : ''}`}
                >
                  {language === 'bn' ? 'আমাদের লক্ষ্য ও রূপকল্প' : 'Vision & Mission'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate ? onNavigate('/committee') : onOpenCommittee()} 
                  className={`hover:text-amber-400 transition-colors font-medium ${currentRoute === '/committee' ? 'text-amber-400 font-bold' : ''}`}
                >
                  {language === 'bn' ? 'কেন্দ্রীয় কার্যনির্বাহী কমিটি (২৭ জন)' : 'Central Executive Committee (27 Members)'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate ? onNavigate('/publications') : onOpenPublications()} 
                  className={`hover:text-white transition-colors ${currentRoute === '/publications' ? 'text-[#c8102e] font-bold' : ''}`}
                >
                  {language === 'bn' ? 'বার্ষিক মানবাধিকার প্রতিবেদন' : 'Annual Reports'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate ? onNavigate('/branches') : onOpenBranches()} 
                  className={`hover:text-white transition-colors ${currentRoute === '/branches' ? 'text-[#c8102e] font-bold' : ''}`}
                >
                  {language === 'bn' ? 'প্যানেল আইনজীবী ডিরেক্টরি' : 'Advocate Directory'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate ? onNavigate('/tracker') : onOpenCaseTracker()} 
                  className={`hover:text-white transition-colors ${currentRoute === '/tracker' ? 'text-amber-400 font-bold' : ''}`}
                >
                  {language === 'bn' ? 'অনলাইন কেস ট্র্যাকার' : 'Case Status Tracker'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate ? onNavigate('/admin') : onOpenAdminDashboard?.()} 
                  className={`hover:text-neutral-200 transition-colors text-[11px] text-neutral-500 hover:underline ${currentRoute === '/admin' ? 'text-amber-400 font-bold' : ''}`}
                  title="Admin Access"
                >
                  <span>{language === 'bn' ? 'অ্যাডমিন' : 'Admin'}</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate ? onNavigate('/apply-membership') : onOpenMembershipApplication?.()} 
                  className={`hover:text-amber-400 transition-colors font-medium flex items-center gap-1.5 ${currentRoute === '/apply-membership' ? 'text-amber-200 font-bold' : 'text-amber-300'}`}
                >
                  <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'bn' ? 'সদস্যপদ আবেদন ফর্ম' : 'Membership Application Form'}</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate ? onNavigate('/contact') : null} 
                  className={`hover:text-white transition-colors ${currentRoute === '/contact' ? 'text-[#c8102e] font-bold' : ''}`}
                >
                  {language === 'bn' ? 'যোগাযোগ ও সচিবালয়' : 'Contact & Secretariat'}
                </button>
              </li>
              <li>
                <button onClick={onOpenDonate} className="hover:text-white transition-colors text-amber-400 font-semibold">
                  {language === 'bn' ? 'অনলাইন অনুদান প্রদান' : 'Make a Donation'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Issues Focus */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider border-b border-neutral-800 pb-2">
              {language === 'bn' ? 'মানবাধিকার বিভাগ' : 'Rights Domains'}
            </h5>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <button onClick={() => onSelectTopic('freedom_of_speech')} className="hover:text-white transition-colors text-left">
                  {t.topics.freedom_of_speech}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTopic('women_and_children')} className="hover:text-white transition-colors text-left">
                  {t.topics.women_and_children}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTopic('extrajudicial_justice')} className="hover:text-white transition-colors text-left">
                  {t.topics.extrajudicial_justice}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTopic('minority_rights')} className="hover:text-white transition-colors text-left">
                  {t.topics.minority_rights}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTopic('prison_reform')} className="hover:text-white transition-colors text-left">
                  {t.topics.prison_reform}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 5: Newsletter */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider border-b border-neutral-800 pb-2">
              {f.newsletterTitle}
            </h5>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              {f.newsletterDesc}
            </p>

            {newsletterSubscribed ? (
              <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-300 p-2.5 rounded-lg text-[11px] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{language === 'bn' ? 'ধন্যবাদ! আপনি সফলভাবে যুক্ত হয়েছেন।' : 'Subscribed to Weekly Dispatch!'}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input 
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-700 text-neutral-200 text-xs p-2.5 rounded-lg focus:outline-none focus:border-[#c8102e]"
                />
                <button
                  type="submit"
                  className="w-full bg-[#c8102e] hover:bg-[#a50d24] text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{f.subscribeBtn}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="mt-12 pt-6 border-t border-neutral-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
          <div>
            {f.copyright}
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-neutral-400 cursor-pointer">{f.privacy}</span>
            <span>•</span>
            <span className="hover:text-neutral-400 cursor-pointer">{f.terms}</span>
            <span>•</span>
            <span className="hover:text-neutral-400 cursor-pointer">{f.sitemap}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
