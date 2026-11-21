import React, { useState } from 'react';
import { 
  X, 
  UserPlus, 
  CheckCircle2, 
  Copy, 
  Check, 
  AlertCircle, 
  ShieldCheck, 
  Building2, 
  FileText, 
  Lock, 
  Award,
  ArrowRight,
  Phone,
  Mail,
  User,
  Briefcase,
  MapPin
} from 'lucide-react';
import { BangladeshDivision, Language, MembershipType } from '../types';
import { translations } from '../data/translations';
import { submitMembershipApplicationToFirebase } from '../lib/firebase';

interface MembershipApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const MembershipApplicationModal: React.FC<MembershipApplicationModalProps> = ({
  isOpen,
  onClose,
  language
}) => {
  const [fullNameBn, setFullNameBn] = useState('');
  const [fullNameEn, setFullNameEn] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nid, setNid] = useState('');
  const [profession, setProfession] = useState('এডভোকেট / প্যানেল আইনজীবী');
  const [customProfession, setCustomProfession] = useState('');
  const [membershipType, setMembershipType] = useState<MembershipType>('panel_lawyer');
  const [division, setDivision] = useState<BangladeshDivision>('Dhaka');
  const [district, setDistrict] = useState('ঢাকা');
  const [experience, setExperience] = useState('');
  const [motivation, setMotivation] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedApplicationId, setSubmittedApplicationId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms) {
      setErrorMessage(language === 'bn' ? 'অনুগ্রহ করে অঙ্গীকারনামায় সম্মতি দিন।' : 'Please accept the declaration.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const actualProfession = profession === 'অন্যান্য' ? customProfession : profession;

    try {
      const res = await submitMembershipApplicationToFirebase({
        fullNameBn: fullNameBn.trim(),
        fullNameEn: fullNameEn.trim(),
        phone: phone.trim(),
        email: email.trim(),
        nid: nid.trim(),
        profession: actualProfession.trim(),
        membershipType,
        division,
        district: district.trim(),
        experience: experience.trim(),
        motivation: motivation.trim()
      });

      if (res.success) {
        setSubmittedApplicationId(res.applicationId);
      } else {
        setErrorMessage(language === 'bn' ? 'আবেদন জমাদানে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।' : 'Failed to submit application. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error submitting application');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = () => {
    if (submittedApplicationId) {
      navigator.clipboard.writeText(submittedApplicationId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleReset = () => {
    setSubmittedApplicationId(null);
    setFullNameBn('');
    setFullNameEn('');
    setPhone('');
    setEmail('');
    setNid('');
    setExperience('');
    setMotivation('');
    setAgreedToTerms(false);
    onClose();
  };

  const divisionsList: { key: BangladeshDivision; bn: string; en: string }[] = [
    { key: 'Dhaka', bn: 'ঢাকা', en: 'Dhaka' },
    { key: 'Chattogram', bn: 'চট্টগ্রাম', en: 'Chattogram' },
    { key: 'Rajshahi', bn: 'রাজশাহী', en: 'Rajshahi' },
    { key: 'Khulna', bn: 'খুলনা', en: 'Khulna' },
    { key: 'Barishal', bn: 'বরিশাল', en: 'Barishal' },
    { key: 'Sylhet', bn: 'সিলেট', en: 'Sylhet' },
    { key: 'Rangpur', bn: 'রংপুর', en: 'Rangpur' },
    { key: 'Mymensingh', bn: 'ময়মনসিংহ', en: 'Mymensingh' }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-neutral-300 flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Header */}
        <div className="bg-neutral-900 text-white px-6 py-4.5 flex items-center justify-between border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-neutral-950 flex items-center justify-center font-bold shadow">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold tracking-tight">
                  {language === 'bn' ? 'সদস্যপদ ও প্যানেল অন্তর্ভুক্তি আবেদন' : 'Apply for Committee / Panel Membership'}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-amber-400 border border-neutral-700">
                  OFFICIAL
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                {language === 'bn' 
                  ? 'বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সাপোর্ট ফাউন্ডেশন (BLHRSF)' 
                  : 'Bangladesh Legal Aid and Human Rights Support Foundation'}
              </p>
            </div>
          </div>

          <button 
            onClick={handleReset}
            className="p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 bg-neutral-50/50">
          {submittedApplicationId ? (
            /* Success State */
            <div className="p-6 text-center space-y-5 bg-white rounded-xl border border-neutral-200 shadow-sm">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h4 className="text-lg font-bold text-neutral-900">
                  {language === 'bn' ? 'সদস্যপদের আবেদন সফলভাবে গৃহীত হয়েছে!' : 'Application Submitted Successfully!'}
                </h4>
                <p className="text-xs text-neutral-600 max-w-md mx-auto leading-relaxed">
                  {language === 'bn'
                    ? 'আপনার আবেদনটি কেন্দ্রীয় কমিটির পর্যালোচনা প্যানেলে পাঠানো হয়েছে। অ্যাডমিন প্যানেল থেকে অনুমোদন সাপেক্ষে আপনার নামে অফিসিয়াল মেম্বার কোড ও ডিজিটাল কিউআর আইডি অ্যাক্রিডিটেশন ইস্যু করা হবে।'
                    : 'Your application has been logged to the Central Executive review registry. Upon admin approval, your official member credentials and digital QR card will be generated.'}
                </p>
              </div>

              {/* Application Tracking Badge */}
              <div className="bg-neutral-100 p-4 rounded-xl border border-neutral-200 max-w-xs mx-auto space-y-1.5">
                <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-500">
                  {language === 'bn' ? 'আবেদন ট্র্যাকিং রেফারেন্স' : 'Application Tracking Ref'}
                </span>
                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono text-base font-black text-[#c8102e]">
                    {submittedApplicationId}
                  </span>
                  <button 
                    onClick={handleCopy}
                    className="p-1.5 text-neutral-500 hover:text-neutral-900 bg-white rounded border border-neutral-300 transition-colors"
                    title="Copy"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-3">
                <button
                  onClick={handleReset}
                  className="bg-neutral-900 hover:bg-black text-white px-6 py-2.5 rounded-lg text-xs font-bold transition-all shadow"
                >
                  {language === 'bn' ? 'সম্পন্ন করুন' : 'Done'}
                </button>
              </div>
            </div>
          ) : (
            /* Application Form */
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Category & Desired Membership Type */}
              <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-3">
                <label className="text-xs font-bold text-neutral-900 block">
                  {language === 'bn' ? '১. সদস্যপদের স্তর বা প্যানেল নির্বাচন করুন:' : '1. Select Desired Membership Tier:'}
                </label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <label className={`p-3 rounded-lg border cursor-pointer transition-all flex items-start gap-2.5 ${
                    membershipType === 'panel_lawyer' ? 'bg-amber-50 border-amber-400 text-neutral-900' : 'bg-neutral-50 border-neutral-200 text-neutral-700'
                  }`}>
                    <input 
                      type="radio" 
                      name="membershipType" 
                      value="panel_lawyer" 
                      checked={membershipType === 'panel_lawyer'}
                      onChange={() => setMembershipType('panel_lawyer')}
                      className="mt-0.5 text-amber-600"
                    />
                    <div>
                      <span className="font-bold block">জেলা / সুপ্রিম কোর্ট প্যানেল আইনজীবী</span>
                      <span className="text-[11px] text-neutral-500">আইনি সহায়তা প্রদান ও আদালতে ভিকটিমদের পক্ষে প্রতিনিধিত্ব</span>
                    </div>
                  </label>

                  <label className={`p-3 rounded-lg border cursor-pointer transition-all flex items-start gap-2.5 ${
                    membershipType === 'central_committee' ? 'bg-amber-50 border-amber-400 text-neutral-900' : 'bg-neutral-50 border-neutral-200 text-neutral-700'
                  }`}>
                    <input 
                      type="radio" 
                      name="membershipType" 
                      value="central_committee" 
                      checked={membershipType === 'central_committee'}
                      onChange={() => setMembershipType('central_committee')}
                      className="mt-0.5 text-amber-600"
                    />
                    <div>
                      <span className="font-bold block">কেন্দ্রীয় কার্যনির্বাহী কমিটি (CEC)</span>
                      <span className="text-[11px] text-neutral-500">জাতীয় পর্যায়ের নেতৃত্ব ও নীতি নির্ধারণী ফোরাম</span>
                    </div>
                  </label>

                  <label className={`p-3 rounded-lg border cursor-pointer transition-all flex items-start gap-2.5 ${
                    membershipType === 'district_executive' ? 'bg-amber-50 border-amber-400 text-neutral-900' : 'bg-neutral-50 border-neutral-200 text-neutral-700'
                  }`}>
                    <input 
                      type="radio" 
                      name="membershipType" 
                      value="district_executive" 
                      checked={membershipType === 'district_executive'}
                      onChange={() => setMembershipType('district_executive')}
                      className="mt-0.5 text-amber-600"
                    />
                    <div>
                      <span className="font-bold block">জেলা / উপজেলা নির্বাহী কমিটি</span>
                      <span className="text-[11px] text-neutral-500">মাঠপর্যায়ে মানবাধিকার লঙ্ঘন তদন্ত ও শাখা পরিচালনা</span>
                    </div>
                  </label>

                  <label className={`p-3 rounded-lg border cursor-pointer transition-all flex items-start gap-2.5 ${
                    membershipType === 'general_member' ? 'bg-amber-50 border-amber-400 text-neutral-900' : 'bg-neutral-50 border-neutral-200 text-neutral-700'
                  }`}>
                    <input 
                      type="radio" 
                      name="membershipType" 
                      value="general_member" 
                      checked={membershipType === 'general_member'}
                      onChange={() => setMembershipType('general_member')}
                      className="mt-0.5 text-amber-600"
                    />
                    <div>
                      <span className="font-bold block">সাধারণ সদস্য / মানবাধিকার কর্মী</span>
                      <span className="text-[11px] text-neutral-500">স্বেচ্ছাসেবী আইনি ক্যাম্পেইন ও জনসচেতনতামূলক কার্যক্রম</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Personal Information */}
              <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-3">
                <label className="text-xs font-bold text-neutral-900 block">
                  {language === 'bn' ? '২. ব্যক্তিগত ও যোগাযোগের তথ্যাবলি:' : '2. Personal & Contact Details:'}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-neutral-700 block mb-1">পূর্ণ নাম (বাংলায়) *</span>
                    <input 
                      type="text" 
                      required
                      value={fullNameBn}
                      onChange={(e) => setFullNameBn(e.target.value)}
                      placeholder="যেমন: এডভোকেট মোঃ শফিকুল ইসলাম"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="font-semibold text-neutral-700 block mb-1">Full Name (English) *</span>
                    <input 
                      type="text" 
                      required
                      value={fullNameEn}
                      onChange={(e) => setFullNameEn(e.target.value)}
                      placeholder="e.g. Adv. Md. Shafiqul Islam"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="font-semibold text-neutral-700 block mb-1">মোবাইল ফোন নম্বর *</span>
                    <input 
                      type="tel" 
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="০১৭XXXXXXXX"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <span className="font-semibold text-neutral-700 block mb-1">ইমেইল ঠিকানা</span>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="advocate@example.com"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="font-semibold text-neutral-700 block mb-1">জাতীয় পরিচয়পত্র (NID) নম্বর *</span>
                    <input 
                      type="text" 
                      required
                      value={nid}
                      onChange={(e) => setNid(e.target.value)}
                      placeholder="১০ বা ১৭ ডিজিটের NID"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <span className="font-semibold text-neutral-700 block mb-1">বর্তমান পেশা *</span>
                    <select
                      value={profession}
                      onChange={(e) => setProfession(e.target.value)}
                      className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                    >
                      <option value="এডভোকেট / প্যানেল আইনজীবী">এডভোকেট / প্যানেল আইনজীবী</option>
                      <option value="মানবাধিকার কর্মী ও গবেষক">মানবাধিকার কর্মী ও গবেষক</option>
                      <option value="শিক্ষাবিদ / অধ্যাপক">শিক্ষাবিদ / অধ্যাপক</option>
                      <option value="সাংবাদিক ও গণমাধ্যমকর্মী">সাংবাদিক ও গণমাধ্যমকর্মী</option>
                      <option value="চিকিৎসক / সমাজসেবক">চিকিৎসক / সমাজসেবক</option>
                      <option value="আইন বিভাগের শিক্ষার্থী">আইন বিভাগের শিক্ষার্থী</option>
                      <option value="অন্যান্য">অন্যান্য পেশা</option>
                    </select>
                  </div>
                </div>

                {profession === 'অন্যান্য' && (
                  <div>
                    <span className="font-semibold text-neutral-700 block mb-1 text-xs">আপনার পেশা উল্লেখ করুন:</span>
                    <input 
                      type="text"
                      required
                      value={customProfession}
                      onChange={(e) => setCustomProfession(e.target.value)}
                      placeholder="পেশার নাম লিখুন"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs"
                    />
                  </div>
                )}
              </div>

              {/* Geographic Information & Background */}
              <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-3">
                <label className="text-xs font-bold text-neutral-900 block">
                  {language === 'bn' ? '৩. এলাকা ও প্রাসঙ্গিক অভিজ্ঞতা:' : '3. Location & Experience:'}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-neutral-700 block mb-1">প্রশাসনিক বিভাগ *</span>
                    <select
                      value={division}
                      onChange={(e) => setDivision(e.target.value as any)}
                      className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs"
                    >
                      {divisionsList.map((d) => (
                        <option key={d.key} value={d.key}>{language === 'bn' ? d.bn : d.en}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="font-semibold text-neutral-700 block mb-1">জেলা ও বার/কোর্ট *</span>
                    <input 
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="যেমন: ঢাকা জজ কোর্ট / চট্টগ্রাম"
                      className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs"
                    />
                  </div>
                </div>

                <div className="text-xs space-y-1">
                  <span className="font-semibold text-neutral-700 block">আইনি/সামাজিক কাজের সংক্ষিপ্ত অভিজ্ঞতা ও বার কাউন্সিল সনদ (যদি থাকে):</span>
                  <textarea 
                    rows={2}
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="বার কাউন্সিল সনদ নম্বর, প্র্যাকটিসের বছর বা মানবাধিকার কাজের বিবরণ..."
                    className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                  />
                </div>

                <div className="text-xs space-y-1">
                  <span className="font-semibold text-neutral-700 block">ফাউন্ডেশনে যুক্ত হয়ে কী ধরনের অবদান রাখতে চান?</span>
                  <textarea 
                    rows={2}
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder="বিনামূল্যে লিগ্যাল এইড প্রদান, আইনি ক্যাম্প পরিচালনা, মানবাধিকার প্রতিবেদন ইত্যাদি..."
                    className="w-full border border-neutral-300 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Declaration & Submit */}
              <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200 text-xs space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-1 text-[#c8102e]"
                  />
                  <span className="text-neutral-700 leading-relaxed">
                    আমি ঘোষণা করছি যে প্রদত্ত তথ্যাবলি সম্পূর্ণ সত্য। আমি বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সাপোর্ট ফাউন্ডেশন (BLHRSF)-এর গঠনতন্ত্র ও মানবাধিকার নীতিমালার প্রতি বিশ্বস্ত থাকব।
                  </span>
                </label>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
                  >
                    বাতিল
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-6 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow transition-all cursor-pointer disabled:opacity-50"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{isSubmitting ? 'জমা হচ্ছে...' : 'আবেদন জমা দিন (Submit Application)'}</span>
                  </button>
                </div>
              </div>

            </form>
          )}
        </div>
      </div>
    </div>
  );
};
