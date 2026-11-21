import React, { useEffect, useState } from 'react';
import { Petition, Language } from '../types';
import { samplePetitions } from '../data/petitions';
import { translations } from '../data/translations';
import { fetchPetitionStatsFromFirebase, signPetitionInFirebase } from '../lib/firebase';
import { AlertCircle, PenTool, CheckCircle2, Users } from 'lucide-react';

interface UrgentAppealsSectionProps {
  language: Language;
}

export const UrgentAppealsSection: React.FC<UrgentAppealsSectionProps> = ({ language }) => {
  const [petitions] = useState<Petition[]>(samplePetitions);
  const [extraCounts, setExtraCounts] = useState<Record<string, number>>({});
  const [signingPetitionId, setSigningPetitionId] = useState<string | null>(null);
  const [signerName, setSignerName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');
  const [signerDistrict, setSignerDistrict] = useState('Dhaka');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signError, setSignError] = useState<string | null>(null);
  const [signedSuccessId, setSignedSuccessId] = useState<string | null>(null);
  const t = translations[language];

  useEffect(() => {
    let mounted = true;
    fetchPetitionStatsFromFirebase().then((stats) => {
      if (mounted && stats) {
        setExtraCounts(stats);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSign = async (e: React.FormEvent, petitionId: string) => {
    e.preventDefault();
    if (!signerName.trim() || !signerEmail.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setSignError(null);

    const res = await signPetitionInFirebase({
      petitionId,
      signerName: signerName.trim(),
      signerEmail: signerEmail.trim(),
      district: signerDistrict,
    });

    if (!res.success) {
      setIsSubmitting(false);
      setSignError(
        language === 'bn'
          ? 'দুঃখিত, স্বাক্ষর সংরক্ষণ করা যায়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।'
          : 'Could not save your signature right now. Please try again.'
      );
      return;
    }

    setExtraCounts((prev) => ({
      ...prev,
      [petitionId]: typeof res.newExtraCount === 'number' ? res.newExtraCount : (prev[petitionId] || 0) + 1,
    }));

    setIsSubmitting(false);
    setSignedSuccessId(petitionId);
    setTimeout(() => {
      setSigningPetitionId(null);
      setSignedSuccessId(null);
      setSignerName('');
      setSignerEmail('');
    }, 2500);
  };

  const toBnNum = (n: number) => {
    const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return n.toLocaleString('en-US').replace(/\d/g, (d) => bnDigits[parseInt(d, 10)]);
  };

  const formatDeadline = (dl: string) => {
    if (language === 'bn') {
      return dl
        .replace('April', 'এপ্রিল')
        .replace('May', 'মে')
        .replace('June', 'জুন')
        .replace('July', 'জুলাই')
        .replace('August', 'আগস্ট')
        .replace('September', 'সেপ্টেম্বর')
        .replace('October', 'অক্টোবর')
        .replace('November', 'নভেম্বর')
        .replace('December', 'ডিসেম্বর')
        .replace('January', 'জানুয়ারি')
        .replace('February', 'ফেব্রুয়ারি')
        .replace('March', 'মার্চ')
        .replace(/\d/g, (d) => ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'][parseInt(d, 10)]);
    }
    return dl;
  };

  return (
    <section id="urgent-appeals-section" className="py-12 bg-white border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8 pb-3 border-b-2 border-[#c8102e]">
          <div>
            <span className="text-xs font-bold text-[#c8102e] uppercase tracking-wider flex items-center gap-1.5 mb-1">
              <AlertCircle className="w-4 h-4" />
              {language === 'bn' ? 'নাগরিক অধিকার ও গণদাবি' : 'Citizen Rights & Public Petitions'}
            </span>
            <h2 className="text-2xl font-black text-neutral-900 font-editorial tracking-tight">
              {t.sections.urgentAppealsTitle}
            </h2>
          </div>
          <p className="text-xs text-neutral-500 max-w-sm hidden md:block text-right">
            {t.sections.urgentAppealsDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {petitions.map((pet) => {
            const totalSignatures = pet.currentSignatures + (extraCounts[pet.id] || 0);
            const percentage = Math.min(100, Math.round((totalSignatures / pet.goalSignatures) * 100));
            const isSigning = signingPetitionId === pet.id;
            const isSigned = signedSuccessId === pet.id;

            return (
              <div
                key={pet.id}
                className="bg-neutral-50 rounded-xl p-6 border border-neutral-200 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-amber-200">
                      {language === 'bn' ? 'জরুরি পিটিশন' : 'Urgent Petition'}
                    </span>
                    <span className="text-xs text-neutral-500 font-medium">
                      {language === 'bn' ? 'মেয়াদ:' : 'Deadline:'} {formatDeadline(pet.deadline)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-neutral-900 font-editorial leading-snug">
                    {pet.title[language]}
                  </h3>

                  <p className="text-xs text-neutral-600 leading-relaxed font-sans-ui">
                    {pet.summary[language]}
                  </p>

                  <div className="bg-white p-3 rounded-lg border border-neutral-200 text-xs text-neutral-700">
                    <strong className="text-neutral-900">{language === 'bn' ? 'আবেদন প্রাপক:' : 'Target Authority:'}</strong> {pet.targetAuthority[language]}
                  </div>

                  {/* Demands preview */}
                  <div className="space-y-1 text-xs text-neutral-700">
                    <span className="font-bold text-neutral-900">{language === 'bn' ? 'প্রধান দাবিসমূহ:' : 'Key Demands:'}</span>
                    <ul className="space-y-1 list-disc list-inside text-neutral-600 pl-1">
                      {pet.demands[language].slice(0, 2).map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-neutral-900 flex items-center gap-1 font-mono">
                        <Users className="w-3.5 h-3.5 text-[#c8102e]" />
                        {language === 'bn' ? toBnNum(totalSignatures) : totalSignatures.toLocaleString()} {language === 'bn' ? 'জন নাগরিক স্বাক্ষর করেছেন' : 'signatures gathered'}
                      </span>
                      <span className="text-neutral-500 text-[11px] font-mono">
                        {language === 'bn' ? 'লক্ষ্য:' : 'Goal:'} {language === 'bn' ? toBnNum(pet.goalSignatures) : pet.goalSignatures.toLocaleString()} ({language === 'bn' ? toBnNum(percentage) : percentage}%)
                      </span>
                    </div>
                    <progress
                      value={percentage}
                      max={100}
                      aria-label={pet.title[language]}
                      className="w-full h-2.5 rounded-full overflow-hidden accent-[#c8102e] bg-neutral-200 block [&::-webkit-progress-bar]:bg-neutral-200 [&::-webkit-progress-value]:bg-[#c8102e] [&::-moz-progress-bar]:bg-[#c8102e]"
                    />
                  </div>
                </div>

                {/* Sign Action or Form */}
                <div className="pt-3 border-t border-neutral-200">
                  {isSigned ? (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-center text-xs font-bold flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>{language === 'bn' ? 'ধন্যবাদ! আপনার স্বাক্ষর সফলভাবে নথিভুক্ত হয়েছে।' : 'Thank you! Your signature has been registered.'}</span>
                    </div>
                  ) : isSigning ? (
                    <form onSubmit={(e) => handleSign(e, pet.id)} className="space-y-3 bg-white p-4 rounded-lg border border-neutral-200">
                      <div className="text-xs font-bold text-neutral-900 flex items-center justify-between">
                        <span>{language === 'bn' ? 'আবেদনে আপনার নাম যুক্ত করুন' : 'Sign the Petition'}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSigningPetitionId(null);
                            setSignError(null);
                          }}
                          className="text-neutral-400 hover:text-neutral-700 text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          placeholder={language === 'bn' ? 'আপনার পূর্ণ নাম *' : 'Your Full Name *'}
                          value={signerName}
                          onChange={(e) => setSignerName(e.target.value)}
                          className="text-xs p-2 border border-neutral-300 rounded focus:outline-none focus:border-[#c8102e]"
                        />
                        <input
                          type="email"
                          required
                          placeholder={language === 'bn' ? 'ইমেইল অ্যাড্রেস *' : 'Your Email *'}
                          value={signerEmail}
                          onChange={(e) => setSignerEmail(e.target.value)}
                          className="text-xs p-2 border border-neutral-300 rounded focus:outline-none focus:border-[#c8102e]"
                        />
                      </div>

                      {signError && (
                        <div className="text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded p-2">
                          {signError}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={signerDistrict}
                          onChange={(e) => setSignerDistrict(e.target.value)}
                          className="text-xs p-2 border border-neutral-300 rounded bg-white"
                        >
                          <option value="Dhaka">Dhaka (ঢাকা)</option>
                          <option value="Chattogram">Chattogram (চট্টগ্রাম)</option>
                          <option value="Sylhet">Sylhet (সিলেট)</option>
                          <option value="Rajshahi">Rajshahi (রাজশাহী)</option>
                          <option value="Khulna">Khulna (খুলনা)</option>
                          <option value="Barishal">Barishal (বরিশাল)</option>
                          <option value="Rangpur">Rangpur (রংপুর)</option>
                          <option value="Mymensingh">Mymensingh (ময়মনসিংহ)</option>
                        </select>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="bg-[#c8102e] hover:bg-[#a50d24] text-white text-xs font-bold px-4 py-2 rounded transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isSubmitting
                            ? (language === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...')
                            : (language === 'bn' ? 'এখনই স্বাক্ষর করুন' : 'Confirm Signature')}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      onClick={() => {
                        setSignError(null);
                        setSigningPetitionId(pet.id);
                      }}
                      className="w-full bg-[#c8102e] hover:bg-[#a50d24] text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                    >
                      <PenTool className="w-4 h-4" />
                      <span>{language === 'bn' ? 'এই আবেদনে স্বাক্ষর করুন' : 'Sign This Petition'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
