import React from 'react';
import { X, Scale, Shield, Landmark, Award, CheckCircle2, Globe, HeartHandshake, FileCheck } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { OfficialLogo } from './OfficialLogo';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  language
}) => {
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

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-neutral-200 flex flex-col justify-between">
        {/* Header */}
        <div className="p-5 border-b border-neutral-200 flex items-center justify-between bg-[#0a2540] text-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <OfficialLogo className="w-12 h-12 flex-shrink-0" />
            <div>
              <h3 className="text-base font-bold font-editorial">
                {language === 'bn' ? 'আমাদের পরিচিতি ও রূপকল্প' : 'About BLHRSF & Mission'}
              </h3>
              <p className="text-xs text-neutral-300">
                {language === 'bn' ? 'বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন' : 'Bangladesh Legal & Human Rights Services Foundation (blhrsf.bd)'}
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

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6 text-neutral-800 text-xs sm:text-sm leading-relaxed">
          {/* Portal accreditation & scope notice */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
            <Globe className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-950">
              <strong className="block font-bold">
                {language === 'bn' ? 'জাতীয় আইনি সুরক্ষা ও মানবাধিকার পোর্টাল:' : 'National Legal Aid & Human Rights Portal:'}
              </strong>
              <span>
                {language === 'bn' 
                  ? 'বিএলএইচআরএসএফ আধুনিক প্রযুক্তি, ৬৪ জেলার প্যানেল আইনজীবী নেটওয়ার্ক এবং হিউম্যান রাইটস ওয়াচ (HRW) স্ট্যান্ডার্ড সমন্বিত একটি স্বাধীন মানবাধিকার পর্যবেক্ষণ ও আইনি সুরক্ষা সংস্থা।'
                  : 'BLHRSF operates an upgraded national investigative and legal aid network across all 64 districts under international human rights monitoring frameworks.'}
              </span>
            </div>
          </div>

          {/* Mission & Vision */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-neutral-50 p-5 rounded-xl border border-neutral-200 space-y-2">
              <h4 className="text-sm font-bold text-neutral-900 font-editorial flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#c8102e]" />
                <span>{language === 'bn' ? 'আমাদের রূপকল্প (Vision)' : 'Our Vision'}</span>
              </h4>
              <p className="text-xs text-neutral-600">
                {language === 'bn'
                  ? 'একটি বৈষম্যহীন, ন্যায়পরায়ণ ও গণতান্ত্রিক বাংলাদেশ বিনির্মাণ—যেখানে জাতি, ধর্ম, বর্ণ ও লিঙ্গ নির্বিশেষে প্রত্যেক নাগরিকের মৌলিক মানবাধিকার ও আইনের আশ্রয় লাভের অধিকার শতভাগ সুরক্ষিত থাকবে।'
                  : 'A democratic, just, and discrimination-free Bangladesh where constitutional fundamental rights and equal access to justice are universally protected.'}
              </p>
            </div>

            <div className="bg-neutral-50 p-5 rounded-xl border border-neutral-200 space-y-2">
              <h4 className="text-sm font-bold text-neutral-900 font-editorial flex items-center gap-2">
                <Landmark className="w-4 h-4 text-amber-500" />
                <span>{language === 'bn' ? 'আমাদের মূল লক্ষ্য (Mission)' : 'Our Mission'}</span>
              </h4>
              <p className="text-xs text-neutral-600">
                {language === 'bn'
                  ? 'নিপীড়িত ও প্রান্তিক মানুষকে সরাসরি বিনামূল্যে আইনি সহায়তা প্রদান, জনস্বার্থে উচ্চ আদালতে রিট মামলা দায়ের, নিরপেক্ষ অনুসন্ধান পরিচালনা এবং মানবাধিকার সুরক্ষায় জাতীয় নীতিমালা সংস্কারে সোচ্চার থাকা।'
                  : 'Delivering direct pro-bono legal defense, filing public interest litigations (PIL), undertaking impartial fact-finding, and championing statutory policy reforms.'}
              </p>
            </div>
          </div>

          {/* Core Objectives */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-neutral-900 font-editorial">
              {language === 'bn' ? 'বিএলএইচআরএসএফ-এর মূল কার্যক্রম ও মূলনীতি' : 'Core Objectives & Activities'}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-700">
              <div className="flex items-start gap-2 bg-neutral-50 p-2.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{language === 'bn' ? 'দরিদ্র ও প্রান্তিক বিচারপ্রার্থীদের বিনামূল্যে আইনজীবী নিয়োগ' : 'Pro-bono legal representation for marginalized citizens'}</span>
              </div>
              <div className="flex items-start gap-2 bg-neutral-50 p-2.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{language === 'bn' ? '২৪/৭ মানবাধিকার লঙ্ঘন মনিটরিং ও জরুরি রেসপন্স সেল' : '24/7 Human rights violation monitoring and rapid response'}</span>
              </div>
              <div className="flex items-start gap-2 bg-neutral-50 p-2.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{language === 'bn' ? 'সুপ্রিম কোর্ট ও জেলা জজ আদালতে জনস্বার্থ মামলা (PIL)' : 'Public Interest Litigation (PIL) in High Court & Supreme Court'}</span>
              </div>
              <div className="flex items-start gap-2 bg-neutral-50 p-2.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{language === 'bn' ? 'নিরপেক্ষ অনুসন্ধান এবং বাৎসরিক মানবাধিকার পরিস্থিতি প্রতিবেদন প্রকাশ' : 'Impartial investigative reporting and annual documentation'}</span>
              </div>
            </div>
          </div>

          {/* Registration & Legal Affiliations */}
          <div className="bg-neutral-900 text-white p-5 rounded-xl space-y-2">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <FileCheck className="w-4 h-4" />
              <span>{language === 'bn' ? 'আইনি স্বীকৃতি ও নিবন্ধন তথ্য' : 'Statutory Registration & Authorization'}</span>
            </h4>
            <p className="text-xs text-neutral-300">
              {language === 'bn'
                ? 'সংস্থাটি গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের সুনির্দিষ্ট আইন ও সংশ্লিষ্ট সমাজকল্যাণ ও এনজিও বিষয়ক বিধিমালার অধীনে যথাযথভাবে নিবন্ধিত ও নিয়ন্ত্রিত। সংস্থার আর্থিক হিসাব প্রতি বছর চার্টার্ড অ্যাকাউন্ট্যান্টস ফার্ম দ্বারা নিরীক্ষিত হয়।'
                : 'Registered and regulated under the relevant non-profit foundation statutes of the Government of the People’s Republic of Bangladesh with annual statutory audits conducted by accredited chartered accountant firms.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
