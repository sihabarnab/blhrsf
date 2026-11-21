import React, { useState } from 'react';
import { 
  Building2, 
  PhoneCall, 
  Mail, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  MessageSquare, 
  ShieldAlert, 
  Globe, 
  Gavel, 
  FileText, 
  User, 
  Phone,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { submitContactMessageToFirebase } from '../lib/firebase';
import { OfficialLogo } from '../components/OfficialLogo';

interface ContactPageProps {
  language: Language;
  onNavigate: (route: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  language,
  onNavigate
}) => {
  const t = translations[language];

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState('ঢাকা');
  const [subject, setSubject] = useState('আইনি সহায়তা প্রয়োজন');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [refId, setRefId] = useState('');

  const divisionalOffices = [
    {
      division: language === 'bn' ? 'ঢাকা কেন্দ্রীয় কার্যালয়' : 'Dhaka Central Head Office',
      location: language === 'bn'
        ? 'প্রধান কার্যালয়: ১৪ কোর্ট হাউজ স্ট্রীট, জাওয়াহের কমপ্লেক্স, ৩য় তলা, রুম নাম্বার: ৩০৪, কোতোয়ালি, জজ কোর্ট, ঢাকা।'
        : 'Head Office: 14 Court House Street, Jawaher Complex, 3rd Floor, Room No: 304, Kotwali, Judge Court, Dhaka.',
      phone: '+৮৮০ ১৬৭৬-৬৭৭৩৮৯',
      email: 'dhaka@blhrsf.bd',
      lead: language === 'bn' ? 'কেন্দ্রীয় আইনি সেল' : 'Central Legal Cell'
    },
    {
      division: language === 'bn' ? 'চট্টগ্রাম বিভাগীয় শাখা' : 'Chattogram Division',
      location: language === 'bn' ? 'আগ্রাবাদ সি/এ, চট্টগ্রাম জজ কোর্ট রোড' : 'Agrabad C/A, Court Road, Chattogram',
      phone: '+৮৮০ ১৭১১-৬৬৭৭৮৮',
      email: 'chattogram@blhrsf.bd',
      lead: language === 'bn' ? 'বিভাগীয় প্রধান সমন্বয়ক' : 'Divisional Lead Advocate'
    },
    {
      division: language === 'bn' ? 'সিলেট বিভাগীয় শাখা' : 'Sylhet Division',
      location: language === 'bn' ? 'জিন্দাবাজার ও জেলা বার ভবন, সিলেট' : 'Zindabazar & District Bar, Sylhet',
      phone: '+৮৮০ ১৭২২-৩৩৪৪৫৫',
      email: 'sylhet@blhrsf.bd',
      lead: language === 'bn' ? 'সিলেট আইনি সহায়তা উইং' : 'Sylhet Legal Cell'
    },
    {
      division: language === 'bn' ? 'রাজশাহী বিভাগীয় শাখা' : 'Rajshahi Division',
      location: language === 'bn' ? 'গ্রেটার রোড ও কোর্ট চত্বর, রাজশাহী' : 'Greater Road & Court Area, Rajshahi',
      phone: '+৮৮০ ১৭৩৩-৪৫৫৫৬৬',
      email: 'rajshahi@blhrsf.bd',
      lead: language === 'bn' ? 'রাজশাহী মনিটরিং সেল' : 'Rajshahi Monitoring Cell'
    },
    {
      division: language === 'bn' ? 'খুলনা বিভাগীয় শাখা' : 'Khulna Division',
      location: language === 'bn' ? 'কেডিএ এভিনিউ, শিববাড়ি মোড়, খুলনা' : 'KDA Avenue, Shib Bari Mor, Khulna',
      phone: '+৮৮০ ১৭৪৪-৫৬৬৭৭৮',
      email: 'khulna@blhrsf.bd',
      lead: language === 'bn' ? 'খুলনা মানবাধিকার ডেস্ক' : 'Khulna Human Rights Desk'
    },
    {
      division: language === 'bn' ? 'বরিশাল বিভাগীয় শাখা' : 'Barishal Division',
      location: language === 'bn' ? 'সদর রোড ও জেলা জজ আদালত প্রাঙ্গণ, বরিশাল' : 'Sadar Road & Judge Court, Barishal',
      phone: '+৮৮০ ১৭৫৫-৬৭৭৮৮৯',
      email: 'barishal@blhrsf.bd',
      lead: language === 'bn' ? 'উপকূলীয় আইনি উইং' : 'Coastal Legal Wing'
    },
    {
      division: language === 'bn' ? 'রংপুর বিভাগীয় শাখা' : 'Rangpur Division',
      location: language === 'bn' ? 'কাচারী বাজার, কোর্ট রোড, রংপুর' : 'Kachari Bazar, Court Road, Rangpur',
      phone: '+৮৮০ ১৭৬৬-৭৮৮৯৯০',
      email: 'rangpur@blhrsf.bd',
      lead: language === 'bn' ? 'উত্তরবঙ্গ সমন্বয় সেল' : 'North Bengal Liaison'
    },
    {
      division: language === 'bn' ? 'ময়মনসিংহ বিভাগীয় শাখা' : 'Mymensingh Division',
      location: language === 'bn' ? 'টাউন হল মোড় ও স্টেশন রোড, ময়মনসিংহ' : 'Town Hall Mor, Mymensingh',
      phone: '+৮৮০ ১৭৭৭-৮৯৯০০১',
      email: 'mymensingh@blhrsf.bd',
      lead: language === 'bn' ? 'ময়মনসিংহ লিগ্যাল ডেস্ক' : 'Mymensingh Legal Desk'
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !message.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);

    const res = await submitContactMessageToFirebase({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      district,
      subject,
      message: message.trim(),
    });

    if (!res.success) {
      setIsSubmitting(false);
      setSubmitError(
        language === 'bn'
          ? 'দুঃখিত, বার্তাটি সার্ভারে সংরক্ষণ করা যায়নি। অনুগ্রহ করে হটলাইনে কল করুন অথবা পুনরায় চেষ্টা করুন।'
          : 'Could not save your inquiry right now. Please retry or call our 24/7 hotline.'
      );
      return;
    }

    setRefId(res.messageId);
    setIsSuccess(true);
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 pb-16">
      {/* 1. Top Breadcrumb & Institutional Header */}
      <div className="bg-[#121212] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto space-y-4">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <button 
              onClick={() => onNavigate('/')} 
              className="hover:text-white transition-colors cursor-pointer"
            >
              {language === 'bn' ? 'হোম' : 'Home'}
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-amber-400 font-medium">
              {language === 'bn' ? 'যোগাযোগ ও সচিবালয়' : 'Contact & Secretariat'}
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-500/40 text-red-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Building2 className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'সরাসরি যোগাযোগ ও সচিবালয়' : 'Official Contact & Secretariat'}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black font-editorial tracking-tight text-white">
                {language === 'bn' ? 'কেন্দ্রীয় কার্যালয় ও জেলা সমন্বয় সেল' : 'Central Secretariat & District Network'}
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-neutral-300 max-w-2xl leading-relaxed">
                {language === 'bn'
                  ? 'আইনি সহায়তা, মানবাধিকার লঙ্ঘন রিপোর্ট, সালিশি মধ্যস্থতা বা যেকোনো প্রাতিষ্ঠানিক অনুসন্ধানের জন্য আমাদের সাথে যোগাযোগ করুন।'
                  : 'Reach out to our central legal secretariat or regional liaison desks for legal defense, dispute mediation, and inquiries.'}
              </p>
            </div>

            {/* Quick Action in Banner */}
            <div className="flex items-center gap-3">
              <a
                href="tel:+8801676677389"
                className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-5 py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-lg transition-transform hover:scale-105"
              >
                <PhoneCall className="w-4 h-4 animate-pulse" />
                <span>২৪/৭ হটলাইন কল</span>
              </a>

              <a
                href="https://wa.me/8801676677389"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-lg transition-transform hover:scale-105"
              >
                <MessageCircle className="w-4 h-4" />
                <span>হোয়াটসঅ্যাপ</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Four Key Contact Cards Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Head Office */}
          <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-md hover:shadow-lg transition-shadow space-y-2">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#c8102e] flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-neutral-900">
              {language === 'bn' ? 'প্রধান কার্যালয়' : 'Head Office'}
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              {language === 'bn'
                ? 'প্রধান কার্যালয়: ১৪ কোর্ট হাউজ স্ট্রীট, জাওয়াহের কমপ্লেক্স, ৩য় তলা, রুম নাম্বার: ৩০৪, কোতোয়ালি, জজ কোর্ট, ঢাকা।'
                : 'Head Office: 14 Court House Street, Jawaher Complex, 3rd Floor, Room No: 304, Kotwali, Judge Court, Dhaka.'}
            </p>
            <div className="pt-2 text-[11px] text-neutral-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-neutral-400" />
              <span>{language === 'bn' ? 'রবি - বৃহস্পতি: সকাল ৯টা - সন্ধ্যা ৬টা' : 'Sun - Thu: 9:00 AM - 6:00 PM'}</span>
            </div>
          </div>

          {/* Card 2: Hotlines */}
          <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-md hover:shadow-lg transition-shadow space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              <PhoneCall className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-neutral-900">
              {language === 'bn' ? 'জরুরি আইনি হটলাইন' : '24/7 Emergency Hotlines'}
            </h3>
            <div className="space-y-1 text-xs font-mono">
              <a href="tel:+8801676677389" className="text-[#c8102e] font-bold block hover:underline">
                +৮৮০ ১৬৭৬-৬৭৭৩৮৯
              </a>
              <a href="tel:+8801912549683" className="text-neutral-700 font-bold block hover:underline">
                +৮৮০ ১৯১২-৫৪৯৬৮৩
              </a>
            </div>
            <p className="text-[11px] text-emerald-700 font-medium pt-1">
              • দিন-রাত ২৪ ঘণ্টা সার্বক্ষণিক খোলা
            </p>
          </div>

          {/* Card 3: Email Desks */}
          <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-md hover:shadow-lg transition-shadow space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-neutral-900">
              {language === 'bn' ? 'অফিসিয়াল ইমেইল ডেস্ক' : 'Official Email Inquiries'}
            </h3>
            <div className="space-y-1 text-xs font-mono">
              <a href="mailto:info@blhrsf.bd" className="text-blue-700 block hover:underline truncate">
                info@blhrsf.bd
              </a>
              <a href="mailto:legalaid@blhrsf.bd" className="text-neutral-700 block hover:underline truncate">
                legalaid@blhrsf.bd
              </a>
            </div>
            <p className="text-[11px] text-neutral-500 pt-1">
              সাধারণত ২৪ ঘণ্টার মধ্যে উত্তর দেওয়া হয়
            </p>
          </div>

          {/* Card 4: Official Portal */}
          <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-md hover:shadow-lg transition-shadow space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-neutral-900">
              {language === 'bn' ? 'অফিসিয়াল ওয়েব পোর্টাল' : 'Official Web Portal'}
            </h3>
            <div className="text-xs font-mono text-emerald-800 font-bold">
              https://blhrsf.bd
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              রেজিস্ট্রেশন নং: এস-১২৮৮৪ | গভঃ অনুমোদিত জাতীয় আইনি সংস্থা
            </p>
          </div>
        </div>
      </div>

      {/* 3. Direct Message Form & Google Map Directions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Contact & Inquiry Form (7 cols) */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-neutral-200 shadow-md space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c8102e] uppercase tracking-wider mb-1">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'সরাসরি বার্তা পাঠান' : 'Send Direct Message'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-editorial text-neutral-900">
                {language === 'bn' ? 'আইনি পরামর্শ বা তথ্য জানতে লিখুন' : 'Leave an Inquiry or Legal Request'}
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                {language === 'bn'
                  ? 'আপনার বার্তা সরাসরি আমাদের কেন্দ্রীয় সচিবালয় লিগ্যাল সেলে পৌঁছে যাবে।'
                  : 'Your communication will be received directly by our Secretariat Legal Desk.'}
              </p>
            </div>

            {isSuccess ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-emerald-900">
                  {language === 'bn' ? 'আপনার বার্তা সফলভাবে গ্রহণ করা হয়েছে!' : 'Your Message Has Been Received!'}
                </h3>
                <p className="text-xs text-emerald-800 max-w-md mx-auto">
                  {language === 'bn'
                    ? 'আমাদের আইনি কর্মকর্তা আপনার তথ্যাবলি পর্যালোচনা করে দ্রুত প্রদত্ত মোবাইল নম্বরে যোগাযোগ করবেন।'
                    : 'Our legal coordinator will review your inquiry and contact you shortly.'}
                </p>
                <div className="inline-block bg-white px-3 py-1.5 rounded-lg border border-emerald-300 font-mono text-xs font-bold text-neutral-800">
                  Ref No: {refId}
                </div>
                <div>
                  <button
                    onClick={() => {
                      setIsSuccess(false);
                      setFullName('');
                      setPhone('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="mt-3 text-xs bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    আরেকটি বার্তা পাঠান
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      {language === 'bn' ? 'আপনার পূর্ণ নাম *' : 'Full Name *'}
                    </label>
                    <input 
                      type="text"
                      required
                      placeholder={language === 'bn' ? 'যেমন: মোহাম্মদ আরিফুল ইসলাম' : 'Full Name'}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#c8102e]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      {language === 'bn' ? 'মোবাইল নম্বর *' : 'Phone Number *'}
                    </label>
                    <input 
                      type="tel"
                      required
                      placeholder="০১৭১১-xxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#c8102e]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      {language === 'bn' ? 'ইমেইল অ্যাড্রেস' : 'Email Address'}
                    </label>
                    <input 
                      type="email"
                      placeholder="email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#c8102e]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      {language === 'bn' ? 'জেলা নির্বাচন করুন' : 'Your District'}
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl bg-white focus:outline-none focus:border-[#c8102e]"
                    >
                      <option value="ঢাকা">ঢাকা (Dhaka)</option>
                      <option value="চট্টগ্রাম">চট্টগ্রাম (Chattogram)</option>
                      <option value="সিলেট">সিলেট (Sylhet)</option>
                      <option value="রাজশাহী">রাজশাহী (Rajshahi)</option>
                      <option value="খুলনা">খুলনা (Khulna)</option>
                      <option value="বরিশাল">বরিশাল (Barishal)</option>
                      <option value="রংপুর">রংপুর (Rangpur)</option>
                      <option value="ময়মনসিংহ">ময়মনসিংহ (Mymensingh)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    {language === 'bn' ? 'বার্তার বিষয়/বিভাগ *' : 'Inquiry Subject *'}
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl bg-white focus:outline-none focus:border-[#c8102e]"
                  >
                    <option value="আইনি সহায়তা প্রয়োজন">বিনামূল্যে আইনি সহায়তা ও পরামর্শ</option>
                    <option value="মানবাধিকার লঙ্ঘন রিপোর্ট">মানবাধিকার লঙ্ঘন ও নির্যাতনের অভিযোগ</option>
                    <option value="পারিবারিক বিরোধ সালিশ">পারিবারিক বিরোধ নিষ্পত্তি ও সালিশ (ADR)</option>
                    <option value="কমিটি সদস্যপদ অনুসন্ধান">জেলা কমিটি ও সদস্যপদ সংক্রান্ত</option>
                    <option value="মিডিয়া ও জনসংযোগ">মিডিয়া, প্রেস ও সাধারণ প্রাতিষ্ঠানিক যোগাযোগ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    {language === 'bn' ? 'আপনার বিস্তারিত বার্তা বা বিবরণ *' : 'Detailed Message *'}
                  </label>
                  <textarea 
                    rows={4}
                    required
                    placeholder={language === 'bn' ? 'আপনার সমস্যা বা জিজ্ঞাস্য বিস্তারিত লিখুন...' : 'Write your detailed message or legal query...'}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full text-xs p-3 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#c8102e] leading-relaxed"
                  />
                </div>

                {submitError && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700 font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-[#c8102e] flex-shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#c8102e] hover:bg-[#a50d24] text-white py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'পাঠানো হচ্ছে...' : (language === 'bn' ? 'বার্তা পাঠান' : 'Submit Message')}</span>
                </button>
              </form>
            )}
          </div>

          {/* RIGHT: Embedded Google Map & Directions Guide (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Map Card */}
            <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#c8102e]" />
                  <h3 className="font-bold text-sm text-neutral-900">
                    {language === 'bn' ? 'প্রধান কার্যালয়ের অবস্থান' : 'Head Office Location'}
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded">
                  কোতোয়ালি, ঢাকা-১১০০
                </span>
              </div>

              {/* Exact Head Office Address Banner + Google Maps Link */}
              <div className="flex items-start justify-between gap-2 bg-red-50/70 border border-red-100 p-3 rounded-xl">
                <p className="text-xs text-neutral-800 font-medium leading-relaxed">
                  {language === 'bn'
                    ? 'প্রধান কার্যালয়: ১৪ কোর্ট হাউজ স্ট্রীট, জাওয়াহের কমপ্লেক্স, ৩য় তলা, রুম নাম্বার: ৩০৪, কোতোয়ালি, জজ কোর্ট, ঢাকা।'
                    : 'Head Office: 14 Court House Street, Jawaher Complex, 3rd Floor, Room No: 304, Kotwali, Judge Court, Dhaka.'}
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=14+Court+House+Street,+Jawaher+Complex,+Kotwali,+Judge+Court,+Dhaka"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#c8102e] hover:underline whitespace-nowrap flex-shrink-0 pt-0.5"
                >
                  <span>{language === 'bn' ? 'ম্যাপে দেখুন' : 'Open Map'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Responsive Embedded Map */}
              <div className="w-full h-64 sm:h-72 rounded-xl overflow-hidden border border-neutral-200 relative bg-neutral-100 shadow-inner">
                <iframe
                  title="BLHRSF Head Office Map - 14 Court House Street, Jawaher Complex, Judge Court, Dhaka"
                  src="https://www.google.com/maps?q=14+Court+House+Street,+Jawaher+Complex,+Kotwali,+Judge+Court,+Dhaka&hl=bn&z=17&output=embed"
                  width="100%"
                  height="100%"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0"
                />
              </div>

              {/* Transit Directions */}
              <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-200 text-xs space-y-1.5 text-neutral-700">
                <div className="font-bold text-neutral-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>{language === 'bn' ? 'কীভাবে আসবেন (যাতায়াত নির্দেশনা):' : 'Directions & Landmarks:'}</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  • <strong>জজ কোর্ট ও ঢাকা বার অ্যাসোসিয়েশন:</strong> জজ কোর্ট প্রাঙ্গণ ও ঢাকা বার ভবন সংলগ্ন ১৪ কোর্ট হাউজ স্ট্রীটের জাওয়াহের কমপ্লেক্স (৩য় তলা, রুম নং: ৩০৪)।
                </p>
                <p className="text-[11px] leading-relaxed">
                  • <strong>রায়সাহেব বাজার ও কোতোয়ালি মোড়:</strong> রায়সাহেব বাজার মোড় অথবা ভিক্টোরিয়া পার্ক এলাকা থেকে ২-৩ মিনিটের হাঁটার দূরত্ব।
                </p>
                <p className="text-[11px] leading-relaxed">
                  • <strong>গুলিস্তান / মতিঝিল ও সচিবালয় মেট্রো:</strong> গুলিস্তান বা বাংলাদেশ সচিবালয় মেট্রো স্টেশন থেকে জনসন রোড হয়ে সরাসরি জজ কোর্ট এলাকা।
                </p>
              </div>
            </div>

            {/* Quick Helpline Box */}
            <div className="bg-neutral-900 text-white p-5 rounded-2xl border border-neutral-800 space-y-3">
              <h4 className="font-bold text-sm text-amber-400 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>জরুরি আইনি সহায়তা প্রয়োজন?</span>
              </h4>
              <p className="text-xs text-neutral-300 leading-relaxed">
                আপনার যদি জরুরি আইনি সুরক্ষা, জামিন সহায়তা বা মানবাধিকার লঙ্ঘন অভিযোগ দায়ের করতে হয়, সরাসরি আমাদের আইনি সহায়তা পোর্টালে যান।
              </p>
              <div className="pt-1 flex items-center gap-2">
                <button
                  onClick={() => onNavigate('/legal-aid')}
                  className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  আইনি সহায়তা আবেদন
                </button>
                <button
                  onClick={() => onNavigate('/tracker')}
                  className="bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border border-neutral-700"
                >
                  কেস ট্র্যাকিং
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 4. Divisional Offices Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
            <Globe className="w-3.5 h-3.5 text-emerald-600" />
            <span>{language === 'bn' ? 'বিভাগীয় ও জেলা যোগাযোগ' : 'Divisional Liaison Centers'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-editorial text-neutral-900">
            {language === 'bn' ? '৮টি প্রশাসনিক বিভাগের আঞ্চলিক সমন্বয়কগণ' : 'Divisional Coordination Desks Across Bangladesh'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {divisionalOffices.map((div, idx) => (
            <div 
              key={idx}
              className="bg-white p-4 rounded-xl border border-neutral-200 shadow-2xs hover:border-amber-400/60 transition-all space-y-2 flex flex-col justify-between"
            >
              <div>
                <h4 className="font-bold text-xs text-neutral-900">{div.division}</h4>
                <div className="text-[10px] text-amber-700 font-semibold">{div.lead}</div>
                <p className="text-[11px] text-neutral-600 mt-1.5 leading-relaxed flex items-start gap-1">
                  <MapPin className="w-3 h-3 text-neutral-400 flex-shrink-0 mt-0.5" />
                  <span>{div.location}</span>
                </p>
              </div>

              <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-[11px] font-mono">
                <a href={`tel:${div.phone}`} className="text-[#c8102e] font-bold hover:underline">
                  {div.phone}
                </a>
                <a href={`mailto:${div.email}`} className="text-neutral-500 hover:text-neutral-800">
                  ইমেইল
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
