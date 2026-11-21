import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowLeft, 
  Home, 
  ChevronRight, 
  PhoneCall, 
  Clock, 
  Lock, 
  HelpCircle,
  Search,
  FileCheck2,
  AlertCircle
} from 'lucide-react';
import { Language, HumanRightsTopic, LegalAidCase, BangladeshDivision } from '../types';
import { submitLegalAidApplicationToFirebase, FirebaseApplicationPayload } from '../lib/firebase';

interface LegalAidPageProps {
  language: Language;
  onNavigate: (route: string) => void;
  onCaseCreated?: (newCase: LegalAidCase) => void;
  initialMode?: 'aid' | 'violation';
}

export const LegalAidPage: React.FC<LegalAidPageProps> = ({
  language,
  onNavigate,
  onCaseCreated,
  initialMode = 'aid'
}) => {
  const [mode, setMode] = useState<'aid' | 'violation'>(initialMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successTrackingId, setSuccessTrackingId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [fatherOrHusbandName, setFatherOrHusbandName] = useState('');
  const [nidOrBirthReg, setNidOrBirthReg] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [division, setDivision] = useState<BangladeshDivision>('Dhaka');
  const [district, setDistrict] = useState('ঢাকা');
  const [upazila, setUpazila] = useState('');
  const [caseCategory, setCaseCategory] = useState<HumanRightsTopic>('legal_aid_access');
  const [incidentDate, setIncidentDate] = useState('');
  const [briefDescription, setBriefDescription] = useState('');
  const [reliefSought, setReliefSought] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('১৫,০০০ টাকার কম');
  const [isAgreed, setIsAgreed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAgreed) return;

    setSubmitError(null);
    setIsSubmitting(true);
    const trackingNumber = `BLHRSF-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const payload: FirebaseApplicationPayload = {
      trackingNumber,
      fullName,
      fatherOrHusbandName,
      nidOrBirthReg,
      phone,
      email: email || undefined,
      division,
      district,
      upazila,
      caseCategory,
      incidentDate,
      briefDescription,
      reliefSought,
      monthlyIncome,
      status: 'submitted',
      createdAt: new Date().toISOString()
    };

    const initialCase: LegalAidCase = {
      trackingId: trackingNumber,
      submittedAt: new Date().toISOString(),
      category: caseCategory,
      victimName: fullName,
      complainantName: fullName,
      phone,
      district,
      division,
      incidentDate,
      incidentDescription: briefDescription,
      urgency: mode === 'violation' ? 'high' : 'medium',
      status: 'Received',
      assignedAdvocate: 'প্যানেল আইনজীবী বরাদ্দ প্রক্রিয়াধীন',
      courtName: `${district} জেলা জজ আদালত / ট্রাইব্যুনাল`,
      nextUpdate: 'আবেদনটি প্রাথমিক রিভিউ পর্যায়ে রয়েছে',
      isConfidential: true
    };

    try {
      const res = await submitLegalAidApplicationToFirebase(payload, initialCase);
      if (res.success) {
        setSuccessTrackingId(res.trackingId);
        if (onCaseCreated) {
          onCaseCreated(initialCase);
        }
      } else {
        setSubmitError('আবেদন জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে ইন্টারনেট সংযোগ ও সকল তথ্য যাচাই করে পুনরায় চেষ্টা করুন।');
      }
    } catch (err) {
      console.error('Error submitting application:', err);
      setSubmitError('সার্ভারের সাথে সংযোগে ত্রুটি হয়েছে। অনুগ্রহ করে জরুরি হটলাইনে (+৮৮০ ১৬৭৬-৬৭৭৩৮৯) যোগাযোগ করুন।');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSuccessTrackingId(null);
    setFullName('');
    setFatherOrHusbandName('');
    setNidOrBirthReg('');
    setPhone('');
    setEmail('');
    setUpazila('');
    setBriefDescription('');
    setReliefSought('');
    setIsAgreed(false);
  };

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
            <span className="text-neutral-900 font-semibold">আইনি সহায়তা ও অভিযোগ পোর্টাল</span>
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
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-wider mb-2">
            <Scale className="w-4 h-4" />
            <span>বিনামূল্যে আইনি সেবা ও মানবাধিকার সহায়তা</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-editorial">
            অনলাইন আইনি সহায়তা আবেদন ও অভিযোগ কেন্দ্র
          </h1>
          <p className="text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
            দরিদ্র, অসহায় ও প্রান্তিক বিচারপ্রার্থী নাগরিক এবং মানবাধিকার লঙ্ঘনের শিকার যেকোনো ব্যক্তি বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সাপোর্ট ফাউন্ডেশনের বিশেষজ্ঞ প্যানেল আইনজীবীদের মাধ্যমে সম্পূর্ণ বিনামূল্যে আইনি প্রতিনিধিত্ব ও পরামর্শ পেতে আবেদন করতে পারেন।
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
        {/* Success Screen */}
        {successTrackingId ? (
          <div className="bg-white rounded-2xl border border-emerald-200 p-8 sm:p-12 text-center shadow-lg space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-xs uppercase font-bold tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                আবেদন সফলভাবে গ্রহণ করা হয়েছে
              </span>
              <h2 className="text-2xl font-bold text-neutral-900">
                আপনার অফিসিয়াল ট্র্যাকিং আইডি
              </h2>
              <div className="inline-block bg-neutral-900 text-white font-mono text-2xl font-extrabold px-6 py-2.5 rounded-xl border-2 border-emerald-500 shadow-md">
                {successTrackingId}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-neutral-600 max-w-md mx-auto leading-relaxed">
              আইডিটি সংরক্ষণ করে রাখুন। আমাদের কেন্দ্রীয় লিগ্যাল সেল ও জেলা প্যানেল আইনজীবী আগামী ৭২ ঘণ্টার মধ্যে আপনার দেওয়া মোবাইল নম্বরে যোগাযোগ করবেন।
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => onNavigate('/tracker')}
                className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>লাইভ মামলা ট্র্যাকিংয়ে দেখুন</span>
              </button>

              <button
                onClick={handleReset}
                className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer"
              >
                আরেকটি নতুন আবেদন করুন
              </button>
            </div>
          </div>
        ) : (
          /* Application Form & Mode Selector */
          <div className="space-y-6">
            {/* Mode Switcher */}
            <div className="flex items-center gap-3 bg-neutral-100 p-1.5 rounded-xl border border-neutral-200">
              <button
                type="button"
                onClick={() => setMode('aid')}
                className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  mode === 'aid' 
                    ? 'bg-white text-neutral-900 shadow-xs' 
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <Scale className="w-4 h-4 text-emerald-600" />
                <span>বিনামূল্যে আইনি সহায়তা আবেদন</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('violation')}
                className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  mode === 'violation' 
                    ? 'bg-white text-neutral-900 shadow-xs' 
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-[#c8102e]" />
                <span>মানবাধিকার লঙ্ঘন রিপোর্ট / জরুরি অভিযোগ</span>
              </button>
            </div>

            {/* The Form */}
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 sm:p-8 space-y-6">
              
              {/* Section 1: Personal Credentials */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2 border-b pb-2">
                  <span className="w-6 h-6 rounded-full bg-neutral-900 text-white flex items-center justify-center text-xs">১</span>
                  <span>আবেদনকারীর পরিচয় ও যোগাযোগের তথ্য</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-semibold text-neutral-700 block mb-1">আবেদনকারীর পূর্ণ নাম *</label>
                    <input 
                      type="text" 
                      required 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="জাতীয় পরিচয়পত্র অনুযায়ী নাম লিখুন"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-neutral-700 block mb-1">পিতা / স্বামীর নাম *</label>
                    <input 
                      type="text" 
                      required 
                      value={fatherOrHusbandName}
                      onChange={(e) => setFatherOrHusbandName(e.target.value)}
                      placeholder="পিতা অথবা স্বামীর নাম"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-neutral-700 block mb-1">জাতীয় পরিচয়পত্র (NID) / জন্ম নিবন্ধন নম্বর *</label>
                    <input 
                      type="text" 
                      required 
                      value={nidOrBirthReg}
                      onChange={(e) => setNidOrBirthReg(e.target.value)}
                      placeholder="১০, ১৩ বা ১৭ ডিজিটের নম্বর"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-neutral-700 block mb-1">সচল মোবাইল ফোন নম্বর *</label>
                    <input 
                      type="tel" 
                      required 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="০১৭XXXXXXXX"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Address & Location */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2 border-b pb-2">
                  <span className="w-6 h-6 rounded-full bg-neutral-900 text-white flex items-center justify-center text-xs">২</span>
                  <span>ঘটনা বা আদালতের অধিক্ষেত্র ও ঠিকানা</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="font-semibold text-neutral-700 block mb-1">বিভাগ *</label>
                    <select
                      value={division}
                      onChange={(e) => setDivision(e.target.value as any)}
                      className="w-full border border-neutral-300 rounded-lg p-2.5"
                    >
                      <option value="Dhaka">ঢাকা বিভাগ</option>
                      <option value="Chattogram">চট্টগ্রাম বিভাগ</option>
                      <option value="Rajshahi">রাজশাহী বিভাগ</option>
                      <option value="Khulna">খুলনা বিভাগ</option>
                      <option value="Barishal">বরিশাল বিভাগ</option>
                      <option value="Sylhet">সিলেট বিভাগ</option>
                      <option value="Rangpur">রংপুর বিভাগ</option>
                      <option value="Mymensingh">ময়মনসিংহ বিভাগ</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-neutral-700 block mb-1">জেলা *</label>
                    <input 
                      type="text" 
                      required 
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="যেমন: ঢাকা, বগুড়া, কুমিল্লা"
                      className="w-full border border-neutral-300 rounded-lg p-2.5"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-neutral-700 block mb-1">উপজেলা / থানা *</label>
                    <input 
                      type="text" 
                      required 
                      value={upazila}
                      onChange={(e) => setUpazila(e.target.value)}
                      placeholder="যেমন: সাভার, কোতোয়ালি"
                      className="w-full border border-neutral-300 rounded-lg p-2.5"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Legal Subject & Case Details */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2 border-b pb-2">
                  <span className="w-6 h-6 rounded-full bg-neutral-900 text-white flex items-center justify-center text-xs">৩</span>
                  <span>মামলার বিষয়বস্তু ও প্রার্থিত আইনি প্রতিকার</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-semibold text-neutral-700 block mb-1">মামলা / অভিযোগের বিষয়শ্রেণী *</label>
                    <select
                      value={caseCategory}
                      onChange={(e) => setCaseCategory(e.target.value as any)}
                      className="w-full border border-neutral-300 rounded-lg p-2.5"
                    >
                      <option value="legal_aid_access">সাধারণ আইনি সহায়তা ও মামলা পরিচালনা</option>
                      <option value="women_and_children">নারী ও শিশু নির্যাতন / যৌতুক / পারিবারিক সহিংসতা</option>
                      <option value="labor_rights">শ্রমিক অধিকার, ক্ষতিপূরণ ও বকেয়া মজুরি</option>
                      <option value="minority_rights">সংখ্যালঘু সম্প্রদায় ও ক্ষুদ্র নৃগোষ্ঠীর ভূমি সুরক্ষা</option>
                      <option value="prison_reform">গরিব কারাবন্দীদের জামিন ও আইনি প্রতিরক্ষা</option>
                      <option value="digital_security">সাইবার ক্রাইম, অনলাইন ব্ল্যাকমেইল ও হ্যাকিং</option>
                      <option value="extrajudicial_justice">আইনশৃঙ্খলা বাহিনীর ক্ষমতার অপব্যবহার ও নির্যাতন</option>
                      <option value="environmental_justice">পরিবেশ দূষণ, নদী দখল ও জনস্বার্থ মামলা (PIL)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-neutral-700 block mb-1">ঘটনার তারিখ বা মামলা নম্বর (যদি থাকে)</label>
                    <input 
                      type="text" 
                      value={incidentDate}
                      onChange={(e) => setIncidentDate(e.target.value)}
                      placeholder="যেমন: ১০ মার্চ ২০২৬ বা সিআর মামলা নং ১২/২৪"
                      className="w-full border border-neutral-300 rounded-lg p-2.5"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label className="font-semibold text-neutral-700 block mb-1">ঘটনার বিস্তারিত বিবরণ *</label>
                  <textarea 
                    rows={4}
                    required
                    value={briefDescription}
                    onChange={(e) => setBriefDescription(e.target.value)}
                    placeholder="কী ঘটেছে, কারা জড়িত এবং আপনার বর্তমান আইনি বা শারীরিক অবস্থা বিস্তারিত লিখুন..."
                    className="w-full border border-neutral-300 rounded-lg p-3 leading-relaxed"
                  />
                </div>

                <div className="text-xs">
                  <label className="font-semibold text-neutral-700 block mb-1">আপনি ফাউন্ডেশনের কাছে কী সহায়তা বা প্রতিকার চান? *</label>
                  <input 
                    type="text" 
                    required
                    value={reliefSought}
                    onChange={(e) => setReliefSought(e.target.value)}
                    placeholder="যেমন: আদালতে আইনজীবী নিয়োগ, জামিনের আবেদন, থানায় অভিযোগ দায়ের, সালিশি সমঝোতা ইত্যাদি"
                    className="w-full border border-neutral-300 rounded-lg p-2.5"
                  />
                </div>
              </div>

              {/* Declaration & Submit */}
              <div className="pt-4 border-t border-neutral-200 space-y-4">
                <label className="flex items-start gap-2.5 text-xs text-neutral-600 cursor-pointer">
                  <input 
                    type="checkbox" 
                    required 
                    checked={isAgreed}
                    onChange={(e) => setIsAgreed(e.target.checked)}
                    className="mt-0.5 rounded text-[#c8102e] focus:ring-[#c8102e]"
                  />
                  <span>
                    আমি এই মর্মে অঙ্গীকার করছি যে উপরে বর্ণিত সকল তথ্য সম্পূর্ণ সত্য ও সঠিক। ফাউন্ডেশন প্রদত্ত আইনি সহায়তা কেবলমাত্র অসহায় ও নির্যাতিতদের জন্য প্রযোজ্য বিধায় আমি কোনো অসত্য তথ্য প্রদান করিনি।
                  </span>
                </label>

                {submitError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <Lock className="w-4 h-4 text-emerald-600" />
                    <span>আইন অনুযায়ী সকল তথ্য সম্পূর্ণ গোপনীয় ও সুরক্ষিত রাখা হবে।</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !isAgreed}
                    className="w-full sm:w-auto bg-[#c8102e] hover:bg-[#a50d24] text-white px-8 py-3 rounded-lg text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? 'আবেদন জমা হচ্ছে...' : 'আবেদনপত্র জমা দিন (Submit Application)'}
                  </button>
                </div>
              </div>

            </form>
          </div>
        )}
      </div>
    </div>
  );
};
