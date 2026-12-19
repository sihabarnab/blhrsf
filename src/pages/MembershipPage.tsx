import React, { useState, useRef } from 'react';
import { 
  UserPlus, 
  CheckCircle2, 
  ArrowLeft, 
  Home, 
  ChevronRight, 
  Lock, 
  Camera,
  Upload,
  AlertCircle,
  Loader2,
  X
} from 'lucide-react';
import { Language, MembershipType, BangladeshDivision } from '../types';
import { submitMembershipApplicationToFirebase } from '../lib/firebase';
import { compressProfileImageTo100KB, formatFileSize } from '../utils/imageCompression';

interface MembershipPageProps {
  language: Language;
  onNavigate: (route: string) => void;
}

export const MembershipPage: React.FC<MembershipPageProps> = ({
  language,
  onNavigate
}) => {
  const [membershipType, setMembershipType] = useState<MembershipType>('panel_lawyer');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [applicationSuccessId, setApplicationSuccessId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Form Fields
  const [fullNameBn, setFullNameBn] = useState('');
  const [fullNameEn, setFullNameEn] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nid, setNid] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [profession, setProfession] = useState('আইনজীবী / এডভোকেট');
  const [division, setDivision] = useState<BangladeshDivision>('Dhaka');
  const [district, setDistrict] = useState('ঢাকা');
  const [experience, setExperience] = useState('');
  const [motivation, setMotivation] = useState('');
  const [isAgreed, setIsAgreed] = useState(false);

  // Required Profile Photo State (Compressed <= 100 KB)
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoSectionRef = useRef<HTMLDivElement | null>(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string>('');
  const [photoStats, setPhotoStats] = useState<{
    originalSize: string;
    compressedSize: string;
    storedSize: string;
    dimensions: string;
  } | null>(null);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoError(null);
    setSubmitError(null);
    setIsCompressingPhoto(true);

    try {
      const result = await compressProfileImageTo100KB(file);
      setProfilePhotoUrl(result.dataUrl);
      setPhotoStats({
        originalSize: formatFileSize(result.originalBytes),
        compressedSize: formatFileSize(result.compressedBytes),
        storedSize: formatFileSize(result.dataUrlBytes),
        dimensions: `${result.width}×${result.height}px`
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ছবি কম্প্রেস করতে সমস্যা হয়েছে।';
      setPhotoError(msg);
      setProfilePhotoUrl('');
      setPhotoStats(null);
    } finally {
      setIsCompressingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemovePhoto = () => {
    setProfilePhotoUrl('');
    setPhotoStats(null);
    setPhotoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!profilePhotoUrl) {
      setPhotoError('সদস্যপদ আবেদনের জন্য আপনার প্রোফাইল ছবি আপলোড করা বাধ্যতামূলক।');
      photoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (!isAgreed || isCompressingPhoto) return;

    setIsSubmitting(true);
    try {
      const res = await submitMembershipApplicationToFirebase({
        fullNameBn,
        fullNameEn: fullNameEn || fullNameBn,
        phone,
        ...(email.trim() ? { email: email.trim() } : {}),
        nid,
        ...(bloodGroup ? { bloodGroup } : {}),
        profession,
        membershipType,
        division,
        district,
        experience,
        motivation,
        avatarUrl: profilePhotoUrl
      });

      if (res.success) {
        setApplicationSuccessId(res.applicationId);
      } else {
        setSubmitError('আবেদন জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।');
      }
    } catch (err) {
      console.error('Error submitting membership application:', err);
      setSubmitError('ত্রুটি হয়েছে। অনুগ্রহ করে হটলাইনে যোগাযোগ করুন।');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setApplicationSuccessId(null);
    setFullNameBn('');
    setFullNameEn('');
    setPhone('');
    setEmail('');
    setNid('');
    setBloodGroup('');
    setExperience('');
    setMotivation('');
    setIsAgreed(false);
    setProfilePhotoUrl('');
    setPhotoStats(null);
    setPhotoError(null);
    setSubmitError(null);
  };

  return (
    <div className="bg-[#fcfcfd] min-h-screen pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-neutral-500">
            <button 
              onClick={() => onNavigate('/')} 
              className="hover:text-neutral-900 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>হোম</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
            <span className="text-neutral-900 font-semibold">সদস্যপদ ও প্যানেল আইনজীবী আবেদন</span>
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
        <div className="max-w-4xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/10 text-neutral-300 text-xs font-semibold border border-white/10">
            <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
            <span>আইনজীবী প্যানেল ও কার্যনির্বাহী পরিষদ অন্তর্ভুক্তি</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-editorial">
            সদস্যপদ ও প্যানেল আইনজীবী আবেদন পোর্টাল
          </h1>
          <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
            সুপ্রিম কোর্ট ও জেলা বার আইনজীবী, মানবাধিকার গবেষক ও সমাজকর্মীবৃন্দ বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সাপোর্ট ফাউন্ডেশনের অংশীদার হতে আবেদন করতে পারেন।
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
        {applicationSuccessId ? (
          <div className="bg-white rounded-2xl border border-emerald-200 p-8 sm:p-12 text-center shadow-lg space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-xs uppercase font-bold tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                সদস্যপদ আবেদন সফলভাবে গৃহীত হয়েছে
              </span>
              <h2 className="text-2xl font-bold text-neutral-900">
                আপনার অফিসিয়াল আবেদন রেফারেন্স আইডি
              </h2>
              <div className="inline-block bg-neutral-900 text-white font-mono text-2xl font-extrabold px-6 py-2.5 rounded-xl border-2 border-emerald-500 shadow-md">
                {applicationSuccessId}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-neutral-600 max-w-md mx-auto leading-relaxed">
              আপনার আবেদনটি ফাউন্ডেশনের কেন্দ্রীয় নির্বাহী সেল ও অ্যাডমিন পর্যালোচনা বোর্ডে প্রেরণ করা হয়েছে। অনুমোদন সাপেক্ষে অফিশিয়াল মেম্বার কোড ও কিউআর ডিজিটাল পরিচয়পত্র প্রদান করা হবে।
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => onNavigate('/committee')}
                className="bg-neutral-900 hover:bg-neutral-800 text-white px-5 py-2.5 rounded-lg text-xs font-bold cursor-pointer"
              >
                বর্তমান কার্যনির্বাহী পরিষদ দেখুন
              </button>
              <button
                onClick={handleReset}
                className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer"
              >
                নতুন আরেকটি আবেদন করুন
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 sm:p-8 space-y-6">
            
            {/* Membership Tier Chooser */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                আবেদনকৃত সদস্যপদের স্তর নির্বাচন করুন *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'panel_lawyer', label: 'প্যানেল আইনজীবী', desc: 'সুপ্রিম কোর্ট / জেলা জজ কোর্ট প্র্যাকটিস' },
                  { id: 'central_committee', label: 'কেন্দ্রীয় পরিষদ সদস্য', desc: 'কেন্দ্রীয় নীতিনির্ধারণী পরিষদ' },
                  { id: 'district_executive', label: 'জেলা / সাধারণ সদস্য', desc: 'স্থানীয় শাখা ও কমিউনিটি সাপোর্ট' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setMembershipType(tier.id as any)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      membershipType === tier.id 
                        ? 'border-neutral-900 bg-neutral-900 text-white shadow-xs' 
                        : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-800'
                    }`}
                  >
                    <div className="font-bold text-xs">{tier.label}</div>
                    <div className={`text-[11px] mt-0.5 ${membershipType === tier.id ? 'text-neutral-300' : 'text-neutral-500'}`}>
                      {tier.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Credentials Fields */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-neutral-900 border-b pb-2">
                ব্যক্তিগত ও পেশাগত তথ্যাবলী
              </h3>

              {/* Required Profile Photo Uploader (Auto-compressed <= 100 KB) */}
              <div
                ref={photoSectionRef}
                className={`rounded-xl border-2 border-dashed p-4 transition-colors ${
                  photoError
                    ? 'border-red-400 bg-red-50/50'
                    : profilePhotoUrl
                    ? 'border-emerald-300 bg-emerald-50/30'
                    : 'border-neutral-300 bg-neutral-50/70'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Photo Preview Circle/Box */}
                  <div className="relative w-24 h-24 rounded-xl bg-white border border-neutral-200 shadow-xs flex items-center justify-center overflow-hidden flex-shrink-0">
                    {isCompressingPhoto ? (
                      <div className="flex flex-col items-center gap-1 text-neutral-500">
                        <Loader2 className="w-6 h-6 animate-spin text-[#c8102e]" />
                        <span className="text-[10px] font-medium">কম্প্রেস হচ্ছে...</span>
                      </div>
                    ) : profilePhotoUrl ? (
                      <>
                        <img
                          src={profilePhotoUrl}
                          alt="আবেদনকারীর প্রোফাইল ছবি"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          title="ছবি সরান"
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-neutral-400 text-center px-2">
                        <Camera className="w-7 h-7" />
                        <span className="text-[10px] font-medium leading-tight">পাসপোর্ট / প্রোফাইল ছবি</span>
                      </div>
                    )}
                  </div>

                  {/* Upload Controls & Compression Info */}
                  <div className="flex-1 text-center sm:text-left space-y-2">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block">
                        আবেদনকারীর প্রোফাইল ছবি (বাধ্যতামূলক) <span className="text-[#c8102e]">*</span>
                      </label>
                      <p className="text-[11px] text-neutral-500 mt-0.5 leading-relaxed">
                        ডিজিটাল আইডি কার্ডের জন্য স্পষ্ট মুখমণ্ডলের ছবি দিন।
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                      <input
                        ref={fileInputRef}
                        id="membership-profile-photo"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="sr-only"
                      />
                      <label
                        htmlFor="membership-profile-photo"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer transition-colors shadow-xs"
                      >
                        <Upload className="w-3.5 h-3.5 text-amber-400" />
                        <span>{profilePhotoUrl ? 'অন্য ছবি পরিবর্তন করুন' : 'প্রোফাইল ছবি আপলোড করুন'}</span>
                      </label>

                      {photoStats && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-100/80 text-emerald-800 border border-emerald-200 text-[11px] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>
                            {photoStats.originalSize} → <strong>{photoStats.compressedSize}</strong> ({photoStats.dimensions}) • ডাটাবেস: {photoStats.storedSize}
                          </span>
                        </div>
                      )}
                    </div>

                    {photoError && (
                      <div className="inline-flex items-center gap-1.5 text-xs text-red-700 font-medium">
                        <AlertCircle className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                        <span>{photoError}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-neutral-700 block mb-1">পূর্ণ নাম (বাংলায়) *</label>
                  <input 
                    type="text" 
                    required 
                    value={fullNameBn}
                    onChange={(e) => setFullNameBn(e.target.value)}
                    placeholder="যেমন: এডভোকেট মোঃ কামরুল ইসলাম"
                    className="w-full border border-neutral-300 rounded-lg p-2.5"
                  />
                </div>

                <div>
                  <label className="font-semibold text-neutral-700 block mb-1">Full Name (English)</label>
                  <input 
                    type="text" 
                    value={fullNameEn}
                    onChange={(e) => setFullNameEn(e.target.value)}
                    placeholder="e.g. Adv. Md. Kamrul Islam"
                    className="w-full border border-neutral-300 rounded-lg p-2.5"
                  />
                </div>

                <div>
                  <label className="font-semibold text-neutral-700 block mb-1">পেশা / কর্মক্ষেত্র *</label>
                  <input 
                    type="text" 
                    required 
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    placeholder="যেমন: আইনজীবী / সহকারী অধ্যাপক / গবেষক"
                    className="w-full border border-neutral-300 rounded-lg p-2.5"
                  />
                </div>

                <div>
                  <label className="font-semibold text-neutral-700 block mb-1">জাতীয় পরিচয়পত্র (NID) নম্বর *</label>
                  <input 
                    type="text" 
                    required 
                    value={nid}
                    onChange={(e) => setNid(e.target.value)}
                    placeholder="১০, ১৩ বা ১৭ ডিজিট"
                    className="w-full border border-neutral-300 rounded-lg p-2.5 font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold text-neutral-700 block mb-1">মোবাইল ফোন নম্বর *</label>
                  <input 
                    type="tel" 
                    required 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="০১৭XXXXXXXX"
                    className="w-full border border-neutral-300 rounded-lg p-2.5 font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold text-neutral-700 block mb-1">রক্তের গ্রুপ (Blood Group) *</label>
                  <select
                    required
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full border border-neutral-300 rounded-lg p-2.5 bg-white font-semibold"
                  >
                    <option value="">রক্তের গ্রুপ নির্বাচন করুন</option>
                    <option value="A+">A+ (এ পজিটিভ)</option>
                    <option value="A-">A- (এ নেগেটিভ)</option>
                    <option value="B+">B+ (বি পজিটিভ)</option>
                    <option value="B-">B- (বি নেগেটিভ)</option>
                    <option value="AB+">AB+ (এবি পজিটিভ)</option>
                    <option value="AB-">AB- (এবি নেগেটিভ)</option>
                    <option value="O+">O+ (ও পজিটিভ)</option>
                    <option value="O-">O- (ও নেগেটিভ)</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-neutral-700 block mb-1">ইমেইল ঠিকানা</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="member@lawbd.org"
                    className="w-full border border-neutral-300 rounded-lg p-2.5"
                  />
                </div>

                <div>
                  <label className="font-semibold text-neutral-700 block mb-1">বিভাগ *</label>
                  <select
                    value={division}
                    onChange={(e) => setDivision(e.target.value as any)}
                    className="w-full border border-neutral-300 rounded-lg p-2.5"
                  >
                    <option value="Dhaka">ঢাকা</option>
                    <option value="Chattogram">চট্টগ্রাম</option>
                    <option value="Rajshahi">রাজশাহী</option>
                    <option value="Khulna">খুলনা</option>
                    <option value="Barishal">বরিশাল</option>
                    <option value="Sylhet">সিলেট</option>
                    <option value="Rangpur">রংপুর</option>
                    <option value="Mymensingh">ময়মনসিংহ</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-neutral-700 block mb-1">জেলা / বার অ্যাসোসিয়েশন *</label>
                  <input 
                    type="text" 
                    required 
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="যেমন: ঢাকা (সুপ্রিম কোর্ট বার)"
                    className="w-full border border-neutral-300 rounded-lg p-2.5"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="font-semibold text-neutral-700 block mb-1">আইনি অভিজ্ঞতা ও বিশেষায়িত ক্ষেত্র</label>
                <input 
                  type="text" 
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="যেমন: ১০ বছর — ফৌজদারি মামলা, জামিন ও মানবাধিকার জনস্বার্থ মামলা (PIL)"
                  className="w-full border border-neutral-300 rounded-lg p-2.5"
                />
              </div>

              <div className="text-xs">
                <label className="font-semibold text-neutral-700 block mb-1">ফাউন্ডেশনে যোগদানের উদ্দেশ্য ও অনুপ্রেরণা *</label>
                <textarea 
                  rows={3}
                  required
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  placeholder="আপনি কীভাবে ফাউন্ডেশনের মানবাধিকার ও আইনি সহায়তা কার্যক্রমে ভূমিকা রাখতে চান..."
                  className="w-full border border-neutral-300 rounded-lg p-2.5 leading-relaxed"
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
                  আমি এই মর্মে অঙ্গীকার করছি যে ফাউন্ডেশনের গঠনতন্ত্র, লক্ষ্য ও নীতিমালার প্রতি আমি সম্পূর্ণ অনুগত থাকব এবং অর্পিত আইনি ও প্রাতিষ্ঠানিক দায়িত্ব নিষ্ঠার সাথে পালন করব।
                </span>
              </label>

              {submitError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <Lock className="w-4 h-4 text-emerald-600" />
                  <span>তথ্যসমূহ কেন্দ্রীয় পরিচালনা বোর্ড কর্তৃক পর্যালোচিত হবে।</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || isCompressingPhoto || !isAgreed}
                  className="w-full sm:w-auto bg-[#c8102e] hover:bg-[#a50d24] text-white px-8 py-3 rounded-lg text-xs font-bold shadow transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'আবেদন জমা হচ্ছে...' : 'সদস্যপদ আবেদন দাখিল করুন'}
                </button>
              </div>
            </div>

          </form>
        )}
      </div>
    </div>
  );
};
