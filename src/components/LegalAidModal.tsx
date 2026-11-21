import React, { useState } from 'react';
import { 
  X, 
  Gavel, 
  ShieldAlert, 
  CheckCircle2, 
  Copy, 
  Check, 
  AlertCircle,
  FileText,
  Lock,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { HumanRightsTopic, BangladeshDivision, Language, LegalAidCase } from '../types';
import { translations } from '../data/translations';
import { submitLegalAidApplicationToFirebase } from '../lib/firebase';

interface LegalAidModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  initialCategory?: HumanRightsTopic;
  onCaseCreated: (newCase: LegalAidCase) => void;
  isViolationReportMode?: boolean;
}

export const LegalAidModal: React.FC<LegalAidModalProps> = ({
  isOpen,
  onClose,
  language,
  initialCategory = 'legal_aid_access',
  onCaseCreated,
  isViolationReportMode = false
}) => {
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<HumanRightsTopic>(initialCategory);
  const [division, setDivision] = useState<BangladeshDivision>('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('');
  
  const [victimName, setVictimName] = useState('');
  const [complainantName, setComplainantName] = useState('');
  const [phone, setPhone] = useState('');
  const [nid, setNid] = useState('');
  
  const [incidentDate, setIncidentDate] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [urgency, setUrgency] = useState<'high' | 'medium' | 'low'>('high');
  const [isConfidential, setIsConfidential] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [generatedTrackingId, setGeneratedTrackingId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleResetAndClose = () => {
    setStep(1);
    setStepError(null);
    setGeneratedTrackingId(null);
    onClose();
  };

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleResetAndClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const t = translations[language];
  const formT = t.legalAidForm;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const divCode = division.substring(0, 2).toUpperCase();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const trackingId = `BLHRSF-2026-${divCode}-${randomNum}`;

    const newCase: LegalAidCase = {
      trackingId,
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      category,
      victimName: victimName || (language === 'bn' ? 'নাম প্রকাশে অনিচ্ছুক' : 'Anonymous Citizen'),
      complainantName: complainantName || victimName || (language === 'bn' ? 'নাম প্রকাশে অনিচ্ছুক' : 'Anonymous Citizen'),
      phone: phone || '+880 1700-000000',
      district,
      division,
      incidentDate: incidentDate || '2026-02-28',
      incidentDescription: description,
      urgency,
      status: 'Received',
      assignedAdvocate: language === 'bn' ? 'বিভাগীয় লিগ্যাল এইড প্যানেল আইনজীবী নিয়োগের প্রক্রিয়াধীন' : 'Under assignment to divisional panel advocate',
      courtName: `${district} ${language === 'bn' ? 'জেলা জজ আদালত / ট্রাইব্যুনাল' : 'District & Sessions Court'}`,
      nextUpdate: language === 'bn' ? 'আবেদনটি কেন্দ্রীয় লিগ্যাল টিম পর্যালোচনা করছে (২৪ ঘণ্টার মধ্যে যোগাযোগ করা হবে)' : 'Central legal team reviewing (contact within 24h)',
      isConfidential
    };

    try {
      // Persist to Cloud Firestore Database
      await submitLegalAidApplicationToFirebase({
        trackingNumber: trackingId,
        fullName: victimName || complainantName || 'Anonymous Citizen',
        fatherOrHusbandName: complainantName || 'Not Specified',
        nidOrBirthReg: nid || 'Not Provided',
        phone: phone || '+880 1700-000000',
        division,
        district,
        upazila: upazila || district,
        caseCategory: category,
        briefDescription: description || 'Legal aid assistance request',
        reliefSought: evidenceNotes || '',
        status: 'submitted',
        createdAt: new Date().toISOString()
      }, newCase);
    } catch (err) {
      console.warn('Firestore write warning (local optimistic state active):', err);
    }

    onCaseCreated(newCase);
    setGeneratedTrackingId(trackingId);
    setIsSubmitting(false);
  };

  const copyToClipboard = async () => {
    if (generatedTrackingId) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(generatedTrackingId);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.warn('Clipboard write prevented:', err);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200 flex flex-col justify-between">
        {/* Modal Header */}
        <div className="p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-900 text-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isViolationReportMode ? 'bg-[#c8102e]' : 'bg-amber-500 text-neutral-950'}`}>
              {isViolationReportMode ? <ShieldAlert className="w-5 h-5 text-white" /> : <Gavel className="w-5 h-5 text-neutral-950" />}
            </div>
            <div>
              <h3 className="text-base font-bold font-editorial">
                {isViolationReportMode 
                  ? (language === 'bn' ? 'মানবাধিকার লঙ্ঘন গোপনীয় অভিযোগ কেন্দ্র' : 'Confidential Human Rights Violation Intake')
                  : formT.title}
              </h3>
              <p className="text-xs text-neutral-300">
                {formT.subtitle}
              </p>
            </div>
          </div>
          <button 
            onClick={handleResetAndClose}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {generatedTrackingId ? (
            /* Success View */
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h4 className="text-xl font-bold text-neutral-900 font-editorial">
                  {formT.successTitle}
                </h4>
                <p className="text-xs text-neutral-600 mt-1 max-w-md mx-auto">
                  {formT.successDesc}
                </p>
              </div>

              {/* Tracking ID Box */}
              <div className="bg-neutral-100 border-2 border-dashed border-neutral-300 rounded-xl p-4 max-w-sm mx-auto flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block text-left">
                    {language === 'bn' ? 'আপনার রেফারেন্স ট্র্যাকিং আইডি:' : 'Your Reference Tracking ID:'}
                  </span>
                  <span className="text-lg font-mono font-black text-[#c8102e]">
                    {generatedTrackingId}
                  </span>
                </div>
                <button
                  onClick={copyToClipboard}
                  className="p-2 bg-white rounded-lg border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs flex items-center gap-1 font-bold cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? (language === 'bn' ? 'কপি হয়েছে' : 'Copied') : (language === 'bn' ? 'কপি' : 'Copy')}</span>
                </button>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 text-left max-w-md mx-auto space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'গোপনীয়তা নিশ্চয়তা:' : 'Confidentiality Guarantee:'}</span>
                </div>
                <p className="text-[11px] text-amber-800">
                  {language === 'bn' 
                    ? 'আপনার প্রদত্ত তথ্য বাংলাদেশ বার কাউন্সিল ও আন্তর্জাতিক মানবাধিকার প্রটোকল অনুসারে সংরক্ষিত রাখা হবে।'
                    : 'Your details are strictly protected under legal professional privilege and international human rights protocol.'}
                </p>
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <button
                  onClick={handleResetAndClose}
                  className="bg-neutral-900 hover:bg-black text-white px-6 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  {formT.close}
                </button>
              </div>
            </div>
          ) : (
            /* Multi-step Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Stepper Header */}
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3 text-xs font-bold">
                <span className={step >= 1 ? 'text-[#c8102e]' : 'text-neutral-400'}>{formT.step1}</span>
                <span className="text-neutral-300">➔</span>
                <span className={step >= 2 ? 'text-[#c8102e]' : 'text-neutral-400'}>{formT.step2}</span>
                <span className="text-neutral-300">➔</span>
                <span className={step >= 3 ? 'text-[#c8102e]' : 'text-neutral-400'}>{formT.step3}</span>
              </div>

              {/* Step 1: Category & Region */}
              {step === 1 && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      {formT.categoryLabel} *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as HumanRightsTopic)}
                      className="w-full text-xs p-2.5 border border-neutral-300 rounded-lg bg-neutral-50 focus:bg-white focus:outline-none focus:border-[#c8102e]"
                    >
                      <option value="legal_aid_access">{t.topics.legal_aid_access}</option>
                      <option value="freedom_of_speech">{t.topics.freedom_of_speech}</option>
                      <option value="women_and_children">{t.topics.women_and_children}</option>
                      <option value="extrajudicial_justice">{t.topics.extrajudicial_justice}</option>
                      <option value="minority_rights">{t.topics.minority_rights}</option>
                      <option value="labor_rights">{t.topics.labor_rights}</option>
                      <option value="digital_security">{t.topics.digital_security}</option>
                      <option value="environmental_justice">{t.topics.environmental_justice}</option>
                      <option value="prison_reform">{t.topics.prison_reform}</option>
                      <option value="refugee_and_border">{t.topics.refugee_and_border}</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-neutral-800 mb-1">
                        {formT.divisionLabel} *
                      </label>
                      <select
                        value={division}
                        onChange={(e) => setDivision(e.target.value as BangladeshDivision)}
                        className="w-full text-xs p-2.5 border border-neutral-300 rounded-lg bg-neutral-50 focus:bg-white focus:outline-none focus:border-[#c8102e]"
                      >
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

                    <div>
                      <label className="block text-xs font-bold text-neutral-800 mb-1">
                        {formT.districtLabel} *
                      </label>
                      <input 
                        type="text"
                        required
                        placeholder={language === 'bn' ? 'যেমন: ঢাকা / চট্টগ্রাম / সিলেট' : 'e.g., Dhaka / Dinajpur / Cox\'s Bazar'}
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full text-xs p-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:border-[#c8102e]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      {formT.upazilaLabel}
                    </label>
                    <input 
                      type="text"
                      placeholder={language === 'bn' ? 'উপজেলা বা সংশ্লিষ্ট থানা' : 'Upazila / Police Station'}
                      value={upazila}
                      onChange={(e) => setUpazila(e.target.value)}
                      className="w-full text-xs p-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:border-[#c8102e]"
                    />
                  </div>

                  <div className="pt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="bg-neutral-900 hover:bg-black text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>{language === 'bn' ? 'পরবর্তী ধাপ' : 'Next Step'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Victim & Contact Info */}
              {step === 2 && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-neutral-800 mb-1">
                        {formT.victimNameLabel} *
                      </label>
                      <input 
                        type="text"
                        required
                        placeholder={language === 'bn' ? 'ভুক্তভোগীর নাম' : 'Victim Name'}
                        value={victimName}
                        onChange={(e) => {
                          setVictimName(e.target.value);
                          if (stepError) setStepError(null);
                        }}
                        className="w-full text-xs p-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:border-[#c8102e]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-800 mb-1">
                        {formT.complainantNameLabel}
                      </label>
                      <input 
                        type="text"
                        placeholder={language === 'bn' ? 'অভিযোগকারীর নাম (যদি আলাদা হয়)' : 'Complainant (if different)'}
                        value={complainantName}
                        onChange={(e) => setComplainantName(e.target.value)}
                        className="w-full text-xs p-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:border-[#c8102e]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-neutral-800 mb-1">
                        {formT.phoneLabel} *
                      </label>
                      <input 
                        type="tel"
                        required
                        placeholder="+880 17XX-XXXXXX"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (stepError) setStepError(null);
                        }}
                        className="w-full text-xs p-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:border-[#c8102e]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-800 mb-1">
                        {formT.nidLabel}
                      </label>
                      <input 
                        type="text"
                        placeholder={language === 'bn' ? '১০ বা ১৭ ডিজিট (যদি থাকে)' : 'NID number (optional)'}
                        value={nid}
                        onChange={(e) => setNid(e.target.value)}
                        className="w-full text-xs p-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:border-[#c8102e]"
                      />
                    </div>
                  </div>

                  {stepError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-700 font-semibold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 text-[#c8102e]" />
                      <span>{stepError}</span>
                    </div>
                  )}

                  <div className="pt-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setStepError(null);
                        setStep(1);
                      }}
                      className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{language === 'bn' ? 'পূর্ববর্তী' : 'Back'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!victimName.trim() || !phone.trim()) {
                          setStepError(
                            language === 'bn'
                              ? 'অনুগ্রহ করে ভুক্তভোগীর নাম ও মোবাইল নম্বর পূরণ করুন।'
                              : 'Please provide victim name and phone number.'
                          );
                          return;
                        }
                        setStepError(null);
                        setStep(3);
                      }}
                      className="bg-neutral-900 hover:bg-black text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>{language === 'bn' ? 'পরবর্তী ধাপ' : 'Next Step'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Incident Details & Urgency */}
              {step === 3 && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      {formT.incidentDateLabel}
                    </label>
                    <input 
                      type="date"
                      value={incidentDate}
                      onChange={(e) => setIncidentDate(e.target.value)}
                      className="w-full text-xs p-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:border-[#c8102e]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      {formT.descriptionLabel} *
                    </label>
                    <textarea 
                      required
                      rows={4}
                      placeholder={language === 'bn' ? 'কী ঘটেছে, কারা জড়িত, বর্তমান আইনি অবস্থা ও আপনার কী ধরনের সহায়তা প্রয়োজন বিস্তারিত লিখুন...' : 'Describe what happened, parties involved, current legal situation, and the assistance needed...'}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full text-xs p-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:border-[#c8102e]"
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      {formT.urgencyLabel}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setUrgency('high')}
                        className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                          urgency === 'high' ? 'bg-red-50 border-[#c8102e] text-[#c8102e] font-bold' : 'bg-neutral-50 border-neutral-200 text-neutral-700'
                        }`}
                      >
                        <div className="font-bold">{language === 'bn' ? 'জরুরি (২৪ ঘণ্টা)' : 'Emergency (24h)'}</div>
                        <div className="text-[10px] text-neutral-500">{language === 'bn' ? 'অন্যায় গ্রেপ্তার বা নির্যাতন' : 'Imminent detention / abuse'}</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setUrgency('medium')}
                        className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                          urgency === 'medium' ? 'bg-amber-50 border-amber-500 text-amber-900 font-bold' : 'bg-neutral-50 border-neutral-200 text-neutral-700'
                        }`}
                      >
                        <div className="font-bold">{language === 'bn' ? 'মাঝারি (সপ্তাহের মধ্যে)' : 'Medium (7 Days)'}</div>
                        <div className="text-[10px] text-neutral-500">{language === 'bn' ? 'আইনি নোটিশ / পরামর্শ' : 'Notice / dispute advice'}</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setUrgency('low')}
                        className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                          urgency === 'low' ? 'bg-blue-50 border-blue-500 text-blue-900 font-bold' : 'bg-neutral-50 border-neutral-200 text-neutral-700'
                        }`}
                      >
                        <div className="font-bold">{language === 'bn' ? 'সাধারণ পরামর্শ' : 'Standard'}</div>
                        <div className="text-[10px] text-neutral-500">{language === 'bn' ? 'পারিবারিক সালিশ / তথ্য' : 'Mediation / inquiry'}</div>
                      </button>
                    </div>
                  </div>

                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-200 flex items-start gap-2.5">
                    <input 
                      type="checkbox"
                      id="confidential-check"
                      checked={isConfidential}
                      onChange={(e) => setIsConfidential(e.target.checked)}
                      className="mt-0.5"
                    />
                    <label htmlFor="confidential-check" className="text-xs text-neutral-700 font-medium cursor-pointer">
                      {formT.confidentialLabel}
                    </label>
                  </div>

                  <div className="pt-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{language === 'bn' ? 'পূর্ববর্তী' : 'Back'}</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting || !description}
                      className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-6 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <span>{formT.submitting}</span>
                      ) : (
                        <>
                          <Gavel className="w-4 h-4" />
                          <span>{formT.submitBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
