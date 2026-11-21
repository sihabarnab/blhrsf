import React, { useState } from 'react';
import {
  Scale,
  PhoneCall,
  Mail,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Send,
  UserPlus,
  AlertCircle,
  X
} from 'lucide-react';
import { Language, HumanRightsTopic } from '../types';
import { translations } from '../data/translations';
import { OfficialLogo } from './OfficialLogo';
import { subscribeNewsletterInFirebase } from '../lib/firebase';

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
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [legalNoticeType, setLegalNoticeType] = useState<'privacy' | 'terms' | null>(null);

  const t = translations[language];
  const f = t.footer;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setIsSubscribing(true);
    setNewsletterError(null);
    try {
      const res = await subscribeNewsletterInFirebase(newsletterEmail.trim(), 'footer');
      if (res.success) {
        setNewsletterSubscribed(true);
        setNewsletterEmail('');
      } else {
        setNewsletterError(
          language === 'bn'
            ? 'সাবস্ক্রিপশন সংরক্ষণে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।'
            : 'Unable to save subscription. Please try again.'
        );
      }
    } catch {
      setNewsletterError(
        language === 'bn'
          ? 'নেটওয়ার্ক ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
          : 'Network error. Please try again.'
      );
    } finally {
      setIsSubscribing(false);
    }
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
              onClick={onOpenLegalAid}
              className="bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-2 rounded-lg text-xs font-bold border border-neutral-700 transition-colors cursor-pointer"
            >
              {language === 'bn' ? 'আইনি সহায়তা ফর্ম' : 'Legal Aid Request'}
            </button>
            <button
              onClick={onOpenViolationReport}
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
                  className={`hover:text-white transition-colors cursor-pointer ${currentRoute === '/about' ? 'text-[#c8102e] font-bold' : ''}`}
                >
                  {language === 'bn' ? 'আমাদের লক্ষ্য ও রূপকল্প' : 'Vision & Mission'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate ? onNavigate('/committee') : onOpenCommittee()}
                  className={`hover:text-amber-400 transition-colors font-medium cursor-pointer ${currentRoute === '/committee' ? 'text-amber-400 font-bold' : ''}`}
                >
                  {language === 'bn' ? 'কেন্দ্রীয় কার্যনির্বাহী কমিটি ও সদস্য' : 'Central Executive Committee'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate ? onNavigate('/publications') : onOpenPublications()}
                  className={`hover:text-white transition-colors cursor-pointer ${currentRoute === '/publications' ? 'text-[#c8102e] font-bold' : ''}`}
                >
                  {language === 'bn' ? 'বার্ষিক মানবাধিকার প্রতিবেদন' : 'Annual Reports'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate ? onNavigate('/branches') : onOpenBranches()}
                  className={`hover:text-white transition-colors cursor-pointer ${currentRoute === '/branches' ? 'text-[#c8102e] font-bold' : ''}`}
                >
                  {language === 'bn' ? 'প্যানেল আইনজীবী ডিরেক্টরি' : 'Advocate Directory'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate ? onNavigate('/tracker') : onOpenCaseTracker()}
                  className={`hover:text-white transition-colors cursor-pointer ${currentRoute === '/tracker' ? 'text-amber-400 font-bold' : ''}`}
                >
                  {language === 'bn' ? 'অনলাইন কেস ট্র্যাকার' : 'Case Status Tracker'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate ? onNavigate('/admin') : onOpenAdminDashboard?.()}
                  className={`hover:text-neutral-200 transition-colors text-[11px] text-neutral-500 hover:underline cursor-pointer ${currentRoute === '/admin' ? 'text-amber-400 font-bold' : ''}`}
                  title="Admin Access"
                >
                  <span>{language === 'bn' ? 'অ্যাডমিন পোর্টাল' : 'Admin Portal'}</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate ? onNavigate('/apply-membership') : onOpenMembershipApplication?.()}
                  className={`hover:text-amber-400 transition-colors font-medium flex items-center gap-1.5 cursor-pointer ${currentRoute === '/apply-membership' ? 'text-amber-200 font-bold' : 'text-amber-300'}`}
                >
                  <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'bn' ? 'সদস্যপদ আবেদন ফর্ম' : 'Membership Application Form'}</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate ? onNavigate('/contact') : null}
                  className={`hover:text-white transition-colors cursor-pointer ${currentRoute === '/contact' ? 'text-[#c8102e] font-bold' : ''}`}
                >
                  {language === 'bn' ? 'যোগাযোগ ও সচিবালয়' : 'Contact & Secretariat'}
                </button>
              </li>
              <li>
                <button onClick={onOpenDonate} className="hover:text-white transition-colors text-amber-400 font-semibold cursor-pointer">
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
                <button onClick={() => onSelectTopic('freedom_of_speech')} className="hover:text-white transition-colors text-left cursor-pointer">
                  {t.topics.freedom_of_speech}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTopic('women_and_children')} className="hover:text-white transition-colors text-left cursor-pointer">
                  {t.topics.women_and_children}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTopic('extrajudicial_justice')} className="hover:text-white transition-colors text-left cursor-pointer">
                  {t.topics.extrajudicial_justice}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTopic('minority_rights')} className="hover:text-white transition-colors text-left cursor-pointer">
                  {t.topics.minority_rights}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTopic('prison_reform')} className="hover:text-white transition-colors text-left cursor-pointer">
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
                <span>{language === 'bn' ? 'ধন্যবাদ! আপনি সফলভাবে যুক্ত হয়েছেন।' : 'Subscribed to Monthly Dispatch!'}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    setNewsletterError(null);
                  }}
                  className="w-full bg-neutral-900 border border-neutral-700 text-neutral-200 text-xs p-2.5 rounded-lg focus:outline-none focus:border-[#c8102e]"
                />
                {newsletterError && (
                  <p className="text-[11px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{newsletterError}</span>
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSubscribing}
                  className="w-full bg-[#c8102e] hover:bg-[#a50d24] text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubscribing ? (language === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Subscribing...') : f.subscribeBtn}</span>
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
            <button
              type="button"
              onClick={() => setLegalNoticeType('privacy')}
              className="hover:text-neutral-300 transition-colors cursor-pointer"
            >
              {f.privacy}
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setLegalNoticeType('terms')}
              className="hover:text-neutral-300 transition-colors cursor-pointer"
            >
              {f.terms}
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onNavigate ? onNavigate('/branches') : onOpenBranches()}
              className="hover:text-neutral-300 transition-colors cursor-pointer"
            >
              {f.sitemap}
            </button>
          </div>
        </div>
      </div>

      {/* Inline Privacy / Terms Policy Dialog */}
      {legalNoticeType && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white text-neutral-900 rounded-xl max-w-lg w-full p-6 shadow-2xl border border-neutral-200 space-y-4">
            <div className="flex items-start justify-between border-b border-neutral-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-neutral-900">
                  {legalNoticeType === 'privacy' ? f.privacy : f.terms}
                </h3>
                <p className="text-[11px] text-neutral-500">BLHRSF Digital Registry &amp; Legal Aid Charter</p>
              </div>
              <button
                type="button"
                onClick={() => setLegalNoticeType(null)}
                className="p-1 text-neutral-400 hover:text-neutral-900 rounded cursor-pointer"
                aria-label="Close policy notice"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {legalNoticeType === 'privacy' ? (
              <p className="text-xs text-neutral-700 leading-relaxed">
                বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন (BLHRSF) আবেদনকারীদের জাতীয় পরিচয়পত্র, ফোন নম্বর ও আইনি অভিযোগের সকল তথ্য সর্বোচ্চ গোপনীয়তার সাথে সংরক্ষণ করে। প্রদত্ত ব্যক্তিগত তথ্য কেবল প্রো-বোনো আইনি সহায়তা ও প্যানেল আইনজীবী নিয়োগের উদ্দেশ্যে ব্যবহৃত হয় এবং অনুমোদিত ফাউন্ডেশন কর্মকর্তা ব্যতীত অন্য কারও নিকট উন্মুক্ত করা হয় না।
              </p>
            ) : (
              <p className="text-xs text-neutral-700 leading-relaxed">
                এই ওয়েব পোর্টালের মাধ্যমে প্রাপ্ত বিনামূল্যে আইনি সহায়তা আবেদন, কেস ট্র্যাকিং এবং সদস্যপদ যাচাইকরণ ফাউন্ডেশনের গঠনতন্ত্র ও প্রচলিত বাংলাদেশের আইন অনুযায়ী পরিচালিত হয়। ভুয়া বা উদ্দেশ্যপ্রণোদিত তথ্য প্রদান আইনত দণ্ডনীয় বলে গণ্য হতে পারে।
              </p>
            )}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setLegalNoticeType(null)}
                className="bg-neutral-900 hover:bg-black text-white px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
              >
                {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
