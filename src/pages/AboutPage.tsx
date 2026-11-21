import React from 'react';
import { 
  ShieldCheck, 
  Scale, 
  Users, 
  Gavel, 
  HeartHandshake, 
  CheckCircle2, 
  Home, 
  ChevronRight, 
  ArrowLeft,
  Building2,
  PhoneCall,
  Mail,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { Language } from '../types';
import { OfficialLogo } from '../components/OfficialLogo';

interface AboutPageProps {
  language: Language;
  onNavigate: (route: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  language,
  onNavigate
}) => {
  const pillars = [
    {
      title: 'বিনামূল্যে আইনি সহায়তা (Pro Bono Defense)',
      desc: 'অসহায়, দরিদ্র, শ্রমজীবী ও নির্যাতিত নাগরিক এবং নারী ও শিশুদের জেলা ও উচ্চ আদালতে অভিজ্ঞ আইনজীবী প্যানেলের মাধ্যমে সরাসরি আইনি প্রতিনিধিত্ব প্রদান।'
    },
    {
      title: 'জনস্বার্থ মামলা ও পিটিশন (Public Interest Litigation)',
      desc: 'সংবিধানের মৌলিক অধিকার লঙ্ঘন, পরিবেশ দূষণ, বেআইনি আটক এবং সংখ্যালঘু সুরক্ষায় সুপ্রিম কোর্ট হাইকোর্ট বিভাগে যুগান্তকারী রিট পিটিশন দায়ের।'
    },
    {
      title: 'জরুরি মানবাধিকার লঙ্ঘন প্রতিরোধ সেল',
      desc: 'সারাদেশে যেকোনো স্থানে নির্যাতন বা জরুরি মানবাধিকার সংকট দেখা দিলে তাৎক্ষণিক ফ্যাক্ট-ফাইন্ডিং টিম প্রেরণ ও আইনি হস্তক্ষেপ নিশ্চিত করা।'
    },
    {
      title: 'কারাবন্দী ও সুবিচার সংস্কার (Prison Reform)',
      desc: 'দীর্ঘদিন বিনা বিচারে বা অর্থের অভাবে জামিন বঞ্চিত গরিব বন্দীদের আইনি মুক্তি এবং কারাগারের মানবিক পরিবেশ নিশ্চিতকরণে কাজ করা।'
    },
    {
      title: 'আইনি সচেতনতা ও তৃণমূল প্রশিক্ষণ',
      desc: 'শ্রমিক, নারী ও প্রান্তিক জনগোষ্ঠীর মাঝে আইনি অধিকার বিষয়ক নিয়মিত সচেতনতা সভা, কর্মশালা ও পুস্তিকা বিতরণ।'
    },
    {
      title: 'নীতিগত গবেষণা ও মানবাধিকার প্রতিবেদন',
      desc: 'দেশের মানবাধিকার পরিস্থিতি মূল্যায়ন করে নিয়মিত বার্ষিক প্রতিবেদন প্রকাশ ও আইন সংস্কারের সুপারিশ জাতীয় ও আন্তর্জাতিক মহলে তুলে ধরা।'
    }
  ];

  return (
    <div className="bg-[#fcfcfd] min-h-screen pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-neutral-500">
            <button 
              onClick={() => onNavigate('/')} 
              className="hover:text-neutral-900 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>হোম</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
            <span className="text-neutral-900 font-semibold">আমাদের পরিচিতি ও মূলনীতি</span>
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
      <div className="bg-neutral-900 text-white py-12 px-4 sm:px-6 shadow-sm">
        <div className="max-w-5xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/10 text-neutral-300 text-xs font-semibold border border-white/10">
            <Scale className="w-3.5 h-3.5 text-emerald-400" />
            <span>আইন, ন্যায়বিচার ও মানবাধিকার সুরক্ষায় নিবেদিত</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-editorial">
            বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সাপোর্ট ফাউন্ডেশন
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-3xl leading-relaxed">
            একটি অরাজনৈতিক, অলাভজনক এবং জাতীয় পর্যায়ে সক্রিয় মানবাধিকার ও আইনি সহায়তা সংস্থা, যা সমাজের সবচেয়ে প্রান্তিক ও দুর্বলতম মানুষের বিচার পাওয়ার সাংবিধানিক অধিকার নিশ্চিতকরণে প্রতিজ্ঞাবদ্ধ।
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 space-y-10">
        
        {/* Foundation Introduction & History */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-10 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center font-bold">
              <OfficialLogo size={24} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                ফাউন্ডেশনের ঐতিহাসিক প্রেক্ষাপট ও প্রতিষ্ঠা
              </h2>
              <p className="text-xs text-neutral-500">
                Bangladesh Legal Aid and Human Rights Support Foundation (BLHRSF)
              </p>
            </div>
          </div>

          <div className="text-xs sm:text-sm text-neutral-700 leading-relaxed space-y-3.5 font-sans-ui">
            <p>
              গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধানের ২৭, ৩১ ও ৩২ অনুচ্ছেদ অনুযায়ী আইনের দৃষ্টিতে সকল নাগরিক সমান এবং আইনের আশ্রয়লাভ প্রতিটি নাগরিকের অবিচ্ছেদ্য অধিকার। কিন্তু বাস্তবতা হলো, দারিদ্র্য, সামাজিক অনগ্রসরতা ও জটিল বিচারিক প্রক্রিয়ার কারণে লক্ষ লক্ষ মানুষ আদালতে প্রতিকার চাওয়া থেকে বঞ্চিত থাকেন।
            </p>
            <p>
              এই মৌলিক অভাব পূরণের লক্ষ্য নিয়ে সুপ্রিম কোর্ট ও জেলা আদালতের প্রথিতযশা আইনজীবী, মানবাধিকার কর্মী ও সমাজচিন্তাবিদদের যৌথ উদ্যোগে <strong>বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সাপোর্ট ফাউন্ডেশন</strong> প্রতিষ্ঠিত হয়। ফাউন্ডেশন বিশ্বাস করে, সুবিচার কোনো অনুগ্রহ নয়—এটি প্রতিটি নাগরিকের জন্মগত অধিকার।
            </p>
          </div>
        </div>

        {/* 6 Core Pillars Grid */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-neutral-900">
            আমাদের কর্মপরিধি ও ৬টি মূল স্তম্ভ
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pillars.map((pil, idx) => (
              <div 
                key={idx}
                className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs space-y-2 hover:border-neutral-300 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-red-50 text-[#c8102e] font-bold text-xs flex items-center justify-center">
                  ০{idx + 1}
                </div>
                <h4 className="text-sm font-bold text-neutral-900">
                  {pil.title}
                </h4>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {pil.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Central Secretariat & Contact Card */}
        <div className="bg-neutral-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="text-lg font-bold">
              সরাসরি যোগাযোগ ও আইনি পরামর্শ সেল
            </h3>
            <p className="text-xs text-neutral-300 leading-relaxed">
              যেকোনো জরুরি মানবাধিকার লঙ্ঘন বা আইনি সহায়তার প্রয়োজনে আমাদের কেন্দ্রীয় সচিবালয় অথবা হটলাইনে ২৪/৭ যোগাযোগ করুন।
            </p>
            <div className="pt-2 flex flex-wrap gap-4 text-xs font-mono text-neutral-300">
              <a href="tel:+8801676677389" className="flex items-center gap-1.5 hover:text-white transition-colors">
                <PhoneCall className="w-3.5 h-3.5 text-emerald-400" /> +৮৮০ ১৬৭৬-৬৭৭৩৮৯
              </a>
              <a href="mailto:info@blhrsf.bd" className="flex items-center gap-1.5 hover:text-white transition-colors">
                <Mail className="w-3.5 h-3.5 text-emerald-400" /> info@blhrsf.bd
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button
              onClick={() => onNavigate('/legal-aid')}
              className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-5 py-2.5 rounded-lg text-xs font-bold shadow text-center cursor-pointer"
            >
              আইনি সহায়তা আবেদন করুন
            </button>
            <button
              onClick={() => onNavigate('/committee')}
              className="bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-lg text-xs font-semibold text-center border border-white/20 cursor-pointer"
            >
              কার্যনির্বাহী পরিষদ দেখুন
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
