import React from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { CommitteeMember, Language } from '../types';
import { OfficialLogo } from './OfficialLogo';

interface OfficialIdCardPairProps {
  member: CommitteeMember;
  memberCode: string;
  qrDataUrl: string;
  verifyUrl: string;
  language: Language;
  avatarLoadError?: boolean;
  onAvatarError?: () => void;
  showCutGuides?: boolean;
}

export const OfficialIdCardPair: React.FC<OfficialIdCardPairProps> = ({
  member,
  memberCode,
  qrDataUrl,
  verifyUrl,
  language,
  avatarLoadError = false,
  onAvatarError,
  showCutGuides = true
}) => {
  const getInitials = (m: CommitteeMember) => {
    const str = m.name[language] || m.name.bn;
    const clean = str.replace(/^(অ্যাড\.|মোঃ|প্রভাষক|Adv\.|Md\.|Lecturer)\s+/i, '');
    const parts = clean.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] || '') + (parts[1][0] || '');
    }
    return str.slice(0, 2);
  };

  const wrapperClass = showCutGuides
    ? 'p-2 border border-dashed border-neutral-400 rounded-2xl bg-white'
    : 'p-1.5 border border-neutral-200 rounded-2xl bg-white shadow-sm';

  const shortVerifyHost = verifyUrl.replace(/^https?:\/\//, '');

  return (
    <div className="flex flex-col lg:flex-row print:flex-row items-center justify-center gap-6 lg:gap-8 print:gap-8">
      {/* FRONT SIDE OF ID CARD (Crimson & Gold Design) */}
      <div className="flex flex-col items-center">
        <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-2">
          FRONT SIDE (সম্মুখভাগ)
        </span>
        <div className={wrapperClass}>
          <div className="w-[292px] h-[464px] rounded-xl border-2 border-neutral-900 bg-white overflow-hidden flex flex-col justify-between relative select-none">
            {/* Subtle Background Watermark */}
            <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
              <OfficialLogo className="w-48 h-48" showShadow={false} />
            </div>

            {/* Top Crimson & Dark Institutional Header */}
            <div className="relative z-10">
              <div className="bg-neutral-900 pt-2 pb-1 px-3 flex justify-center">
                {/* Lanyard Punch Slot Guide */}
                <div className="w-10 h-1.5 rounded-full bg-white/80 border border-neutral-400" />
              </div>
              <div className="bg-[#c8102e] text-white px-3 py-2.5 flex items-center gap-2 border-b-2 border-amber-400">
                <OfficialLogo className="w-10 h-10 flex-shrink-0" showShadow={false} />
                <div className="min-w-0">
                  <div className="text-[9px] font-black tracking-widest text-amber-300 uppercase">
                    BLHRSF • OFFICIAL ID CARD
                  </div>
                  <div className="text-[10.5px] font-bold leading-tight">
                    বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন
                  </div>
                </div>
              </div>
            </div>

            {/* Center Portrait Photo & Member Identity */}
            <div className="px-3.5 py-1 flex flex-col items-center text-center relative z-10">
              <div className="relative mb-1.5">
                <div className="w-[84px] h-[84px] rounded-xl overflow-hidden border-3 border-amber-400 bg-neutral-900 flex items-center justify-center shadow">
                  {member.avatarUrl && !avatarLoadError ? (
                    <img
                      src={member.avatarUrl}
                      alt={member.name[language]}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                      onError={onAvatarError}
                    />
                  ) : (
                    <span className="text-white font-black text-lg select-none">
                      {getInitials(member)}
                    </span>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white rounded-full p-0.5 border-2 border-white">
                  <CheckCircle2 className="w-3 h-3" />
                </div>
              </div>

              <h2 className="text-[14.5px] font-black text-neutral-900 leading-tight">
                {member.name.bn}
              </h2>
              <p className="text-[10px] font-bold text-neutral-600 mt-0.5 leading-tight">
                {member.name.en}
              </p>

              <div className="mt-1.5 bg-[#c8102e] text-white px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide">
                {member.designation.bn}
              </div>
              <div className="text-[9px] font-semibold text-neutral-500 mt-0.5">
                {member.designation.en}
              </div>

              {/* Member Meta Grid (ID, Conditional Blood Group, NID, Mobile, 1-Year Term) */}
              <div className="w-full mt-2 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-2 text-[9.5px] space-y-1 text-left">
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500">সদস্য আইডি:</span>
                  <strong className="font-mono text-neutral-900">{memberCode}</strong>
                </div>
                {member.bloodGroup?.trim() && (
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-500">রক্তের গ্রুপ:</span>
                    <strong className="font-mono font-black text-[#c8102e]">
                      {member.bloodGroup.trim()}
                    </strong>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500">এনআইডি (NID):</span>
                  <strong className="font-mono text-neutral-900 truncate max-w-[150px]">
                    {member.nid || 'দপ্তরে যাচাইকৃত'}
                  </strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500">মোবাইল নম্বর:</span>
                  <strong className="font-mono text-neutral-900 truncate max-w-[150px]">
                    {member.phone || 'দপ্তরে সংরক্ষিত'}
                  </strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500">পরিষদ মেয়াদ:</span>
                  <strong className="text-neutral-800">২০২৬ - ২০২৭</strong>
                </div>
              </div>
            </div>

            {/* Bottom Signature & Validity Strip with Authentic Chairman Signature */}
            <div className="px-3 pb-2 pt-1 border-t border-neutral-200 bg-neutral-50 flex items-end justify-between relative z-10">
              <div className="text-[9px] font-bold text-emerald-700 flex items-center gap-1 pb-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>VALID &amp; VERIFIED</span>
              </div>
              <div className="text-center flex flex-col items-center">
                <div className="w-28 border-b border-neutral-700 h-7 flex items-end justify-center pb-0.5">
                  <img
                    src="/assets/chairman-signature.png"
                    alt="Chairman Signature"
                    referrerPolicy="no-referrer"
                    className="max-h-6 w-auto object-contain select-none"
                  />
                </div>
                <span className="text-[8.5px] font-bold text-neutral-800 block mt-0.5 leading-tight">
                  চেয়ারম্যান (Chairman)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BACK SIDE OF ID CARD (Crimson & Gold Theme + Exact Information from Official Backside) */}
      <div className="flex flex-col items-center">
        <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-2">
          BACK SIDE (পশ্চাৎভাগ)
        </span>
        <div className={wrapperClass}>
          <div className="w-[292px] h-[464px] rounded-xl border-2 border-neutral-900 bg-white overflow-hidden flex flex-col justify-between relative select-none">
            {/* Subtle Background Watermark */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.045] pointer-events-none">
              <OfficialLogo className="w-48 h-48" showShadow={false} />
            </div>

            {/* Top Dark Appeal Banner + Lawful Support Notice */}
            <div className="relative z-10">
              <div className="bg-neutral-900 pt-1.5 pb-1 px-3 flex justify-center">
                <div className="w-10 h-1.5 rounded-full bg-white/80 border border-neutral-400" />
              </div>
              <div className="bg-neutral-900 text-white px-3 py-1.5 text-center border-b-2 border-[#c8102e]">
                <div className="text-[10px] font-extrabold text-amber-300 leading-tight">
                  Please Provide Necessary Lawful Support
                </div>
                <div className="text-[8.5px] font-semibold text-neutral-200 leading-tight mt-0.5">
                  to the Card Holder &bull; DIGITAL QR VERIFICATION
                </div>
              </div>
              <div className="px-2.5 py-1.5 bg-neutral-50 border-b border-neutral-200 text-center">
                <p className="text-[8.2px] font-semibold text-neutral-800 leading-snug">
                  পরিচয়পত্র বহনকারীকে পেশাগত দায়িত্ব পালনকালে আইনগতভাবে সর্বাত্মক সহযোগিতা প্রদানের জন্য প্রশাসনসহ সর্বমহলের প্রতি অনুরোধ রইল।
                </p>
              </div>
            </div>

            {/* If Found Please Return to It + Head Office Address */}
            <div className="relative z-10 px-2.5 pt-1 text-center">
              <div className="bg-[#c8102e] text-white text-[8.5px] font-bold italic py-0.5 px-2 rounded-xs">
                If Found Please Return to It:
              </div>
              <div className="mt-1">
                <div className="text-[9px] font-extrabold text-neutral-900 leading-tight">
                  বাংলাদেশ লিগ্যাল এন্ড হিউম্যান রাইটস্ সার্ভিসেস ফাউন্ডেশন
                </div>
                <div className="text-[7.2px] font-bold text-neutral-600 leading-tight">
                  Bangladesh Legal &amp; Human Rights Services Foundation
                </div>
              </div>
              <div className="mt-1 pt-1 border-t border-neutral-200">
                <span className="text-[7.2px] font-extrabold uppercase tracking-wider text-[#c8102e] block">
                  Address / প্রধান কার্যালয়
                </span>
                <p className="text-[7.8px] font-semibold text-neutral-800 leading-snug mt-0.5">
                  ১৪ কোর্ট হাউজ স্ট্রীট, জাওয়াহের কমপ্লেক্স, ৩য় তলা, রুম নাম্বার: ৩০৪, কোতোয়ালি, জজ কোর্ট, ঢাকা-১১০০
                </p>
                <p className="text-[6.8px] text-neutral-500 leading-tight">
                  14, Court House Street, Jawaher Complex, 2nd Floor, Room No-304, Kotwali, Dhaka-1100
                </p>
              </div>
            </div>

            {/* Middle Split: Scannable QR Code (Left) + Chairman Contact Info (Right) */}
            <div className="relative z-10 mx-2.5 my-1 p-2 bg-neutral-50 border border-neutral-200 rounded-lg grid grid-cols-12 gap-2 items-center">
              <div className="col-span-5 flex flex-col items-center">
                <div className="p-1 bg-white border-2 border-neutral-900 rounded-lg relative">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="BLHRSF Universal Home Page QR Code"
                      className="w-[84px] h-[84px] object-contain"
                    />
                  ) : (
                    <div className="w-[84px] h-[84px] bg-neutral-100 rounded" />
                  )}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full border border-[#c8102e] flex items-center justify-center">
                    <OfficialLogo className="w-3.5 h-3.5" showShadow={false} />
                  </div>
                </div>
                <span className="text-[6.5px] font-bold text-neutral-700 mt-1 leading-tight text-center">
                  হোম পেজে যেতে স্ক্যান করুন
                </span>
              </div>

              <div className="col-span-7 text-left space-y-0.5 min-w-0">
                <div className="text-[8px] font-black text-neutral-900 leading-tight">
                  IBRAHIM KHALIL (MAJUMDER)
                </div>
                <div className="text-[6.8px] font-semibold text-emerald-700 leading-tight">
                  Advocate, Bangladesh Supreme Court
                </div>
                <div className="text-[6.8px] font-bold text-neutral-800 leading-tight">
                  Chairman: BLHRSF
                </div>
                <div className="text-[6.2px] font-mono text-neutral-700 break-all pt-0.5">
                  E-mail: ibrahimkhaliladvocate@gmail.com
                </div>
                <div className="text-[7.3px] font-mono font-extrabold text-[#c8102e] leading-tight pt-0.5">
                  +88 01912-549683
                </div>
                <div className="text-[7.3px] font-mono font-extrabold text-[#c8102e] leading-tight">
                  +88 01676-677389
                </div>
                <div className="text-[6.6px] font-mono font-bold text-neutral-800 pt-0.5">
                  web: blhrsf.bd &bull; blhrsf.com
                </div>
              </div>
            </div>

            {/* Bottom Reg No, Scan URL & Chairman Signature + Crimson Footer */}
            <div className="relative z-10 mt-auto">
              <div className="px-2.5 pb-1 flex items-end justify-between">
                <div className="min-w-0 pr-2">
                  <div className="text-[7.3px] font-mono font-bold text-neutral-900">
                    Reg No. S-10428 of 09
                  </div>
                  <div className="text-[6px] font-mono text-neutral-500 truncate max-w-[162px]">
                    {shortVerifyHost}
                  </div>
                </div>
                <div className="text-center flex flex-col items-center flex-shrink-0">
                  <div className="w-20 border-b border-neutral-700 h-5 flex items-end justify-center pb-0.5">
                    <img
                      src="/assets/chairman-signature.png"
                      alt="Chairman Signature"
                      referrerPolicy="no-referrer"
                      className="max-h-4 w-auto object-contain select-none"
                    />
                  </div>
                  <span className="text-[7px] font-bold text-neutral-800 leading-tight mt-0.5">
                    Chairman
                  </span>
                </div>
              </div>
              <div className="bg-[#c8102e] text-white text-center py-1 px-2 text-[8px] font-bold tracking-wider border-t border-amber-400">
                ন্যায়বিচার &bull; মানবাধিকার &bull; বিশ্ব শান্তি
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
