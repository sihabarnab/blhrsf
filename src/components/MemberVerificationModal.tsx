import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  ShieldCheck, 
  X, 
  CheckCircle2, 
  QrCode, 
  Download, 
  Copy, 
  Check, 
  Share2, 
  Printer, 
  Search, 
  ExternalLink, 
  Building2, 
  Mail, 
  MapPin, 
  PhoneCall, 
  Award,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import QRCode from 'qrcode';
import { Language, CommitteeMember } from '../types';
import { centralCommitteeMembers } from '../data/committee';
import { OfficialLogo } from './OfficialLogo';
import { getMemberCode, getMemberVerificationUrl } from '../utils/memberUtils';

export { getMemberCode, getMemberVerificationUrl };

interface MemberVerificationModalProps {
  member?: CommitteeMember | null;
  initialMember?: CommitteeMember | null;
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onSelectMember?: (member: CommitteeMember) => void;
  members?: CommitteeMember[];
}

export const MemberVerificationModal: React.FC<MemberVerificationModalProps> = ({
  member,
  initialMember,
  isOpen,
  onClose,
  language,
  onSelectMember,
  members
}) => {
  const allMembers = members && members.length > 0 ? members : centralCommitteeMembers;
  const activeProp = member || initialMember || null;
  const [selectedMemberOverride, setSelectedMemberOverride] = useState<CommitteeMember | null>(null);
  const currentMember = selectedMemberOverride || activeProp || allMembers[0];

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [selectorSearch, setSelectorSearch] = useState('');
  const [showMemberPicker, setShowMemberPicker] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);
  const cardPrintRef = useRef<HTMLDivElement>(null);

  // Sync state if external member changes
  useEffect(() => {
    setSelectedMemberOverride(null);
    setPdfNotice(null);
  }, [activeProp]);

  // Reset image error state when switching members
  useEffect(() => {
    setAvatarLoadError(false);
  }, [currentMember?.id, currentMember?.avatarUrl]);

  // Generate QR Code whenever currentMember changes
  useEffect(() => {
    if (!currentMember) return;

    const verifyUrl = getMemberVerificationUrl(currentMember.id);
    QRCode.toDataURL(verifyUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#111827',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'H'
    })
      .then((url) => {
        setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('Failed to generate QR code', err);
      });
  }, [currentMember?.id]);

  // Keyboard close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Activate dedicated ID Card Print CSS mode while modal is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    document.body.classList.add('printing-id-card');
    return () => {
      document.body.classList.remove('printing-id-card');
    };
  }, [isOpen]);

  if (!isOpen || !currentMember) return null;

  const memberCode = getMemberCode(currentMember);
  const verifyUrl = getMemberVerificationUrl(currentMember.id);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyMemberId = () => {
    navigator.clipboard.writeText(memberCode);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${memberCode}-${currentMember.name.en.replace(/\s+/g, '_')}-QR.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadIdCardPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    setPdfNotice(null);
    try {
      const { generateOfficialIdCardPdf } = await import('../utils/idCardPdf');
      const fileName = await generateOfficialIdCardPdf({
        member: currentMember,
        memberCode,
        verifyUrl,
        qrDataUrl,
        language
      });
      setPdfNotice(
        language === 'bn'
          ? `অফিসিয়াল আইডি কার্ড PDF ডাউনলোড হয়েছে (${fileName})`
          : `Downloaded ID Card PDF (${fileName})`
      );
      setTimeout(() => setPdfNotice(null), 5000);
    } catch (err) {
      console.error('Failed to generate ID card PDF:', err);
      setPdfNotice(
        language === 'bn'
          ? 'PDF তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
          : 'Failed to generate ID Card PDF.'
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    if (typeof document === 'undefined') return;
    document.body.classList.add('printing-id-card');
    const prevTitle = document.title;
    const safeName = (currentMember.name.en || 'Member').replace(/[^a-zA-Z0-9_-]+/g, '_');
    document.title = `BLHRSF-ID-Card-${memberCode}-${safeName}`;

    let printDialogOpened = false;
    const onBeforePrint = () => {
      printDialogOpened = true;
    };
    const restoreTitle = () => {
      document.title = prevTitle;
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', restoreTitle);
    };

    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', restoreTitle);

    try {
      window.print();
    } catch {
      printDialogOpened = false;
    }

    // In sandboxed preview iframes, window.print() is silently blocked and beforeprint never fires.
    // Automatically fall back to direct downloadable PDF generation so the button always works!
    setTimeout(() => {
      document.title = prevTitle;
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', restoreTitle);
      if (!printDialogOpened) {
        void handleDownloadIdCardPdf();
      }
    }, 300);
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'top_leadership':
        return language === 'bn' ? 'শীর্ষ নেতৃত্ব (চেয়ারম্যান ও ভাইস চেয়ারম্যান)' : 'Top Leadership (Chairman & Vice Chairman)';
      case 'secretariat':
        return language === 'bn' ? 'সাধারণ সচিবালয় (মহাসচিব ও যুগ্ম মহাসচিব)' : 'General Secretariat (SG & Joint SG)';
      case 'secretaries':
        return language === 'bn' ? 'বিষয়ভিত্তিক সম্পাদকীয় পরিষদ' : 'Departmental Secretarial Wing';
      default:
        return language === 'bn' ? 'কেন্দ্রীয় কার্যনির্বাহী পরিষদ সদস্য' : 'Central Executive Council Member';
    }
  };

  const getInitials = (m: CommitteeMember) => {
    const str = m.name[language] || m.name.bn;
    const clean = str.replace(/^(অ্যাড\.|মোঃ|প্রভাষক|Adv\.|Md\.|Lecturer)\s+/i, '');
    const parts = clean.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] || '') + (parts[1][0] || '');
    }
    return str.slice(0, 2);
  };

  const filteredOtherMembers = allMembers.filter((m) => {
    if (!selectorSearch.trim()) return true;
    const q = selectorSearch.toLowerCase().trim();
    return (
      m.name.bn.toLowerCase().includes(q) ||
      m.name.en.toLowerCase().includes(q) ||
      m.designation.bn.toLowerCase().includes(q) ||
      m.designation.en.toLowerCase().includes(q) ||
      getMemberCode(m).toLowerCase().includes(q)
    );
  });

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Official Member Identity Verification Card"
    >
      <div 
        id="member-verification-modal"
        className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl border border-neutral-200 overflow-hidden flex flex-col my-auto max-h-[92vh]"
      >
        {/* Modal Top Bar */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 text-white flex items-center justify-between border-b border-neutral-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white tracking-wide">
                  {language === 'bn' ? 'সদস্য পরিচয়পত্র ও কিউআর কোড ভেরিফিকেশন' : 'Member ID & QR Code Verification Portal'}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>{language === 'bn' ? 'অফিসিয়াল ডাটাবেজ' : 'Live Official Record'}</span>
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 font-mono">
                {language === 'bn' ? 'বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন' : 'Bangladesh Legal & Human Rights Services Foundation'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMemberPicker(!showMemberPicker)}
              className="px-2.5 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg border border-neutral-700 transition-colors flex items-center gap-1.5 cursor-pointer"
              title={language === 'bn' ? 'অন্য সদস্য নির্বাচন' : 'Switch Member'}
            >
              <Search className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">
                {language === 'bn'
                  ? `অন্যান্য সদস্য (${allMembers.length.toString().replace(/\d/g, d => ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'][parseInt(d, 10)])})`
                  : `Other Members (${allMembers.length})`}
              </span>
            </button>
            <button
              id="close-member-verification-btn"
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Member Switcher Dropdown Drawer (if toggled) */}
        {showMemberPicker && (
          <div className="bg-neutral-50 border-b border-neutral-200 p-4 space-y-3 flex-shrink-0 animate-in slide-in-from-top duration-150">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-700">
                {language === 'bn' ? 'কেন্দ্রীয় কমিটির যেকোনো সদস্যের QR কোড ও তথ্য দেখতে নির্বাচন করুন:' : 'Select any member to view their unique QR code and verified record:'}
              </span>
              <button
                onClick={() => setShowMemberPicker(false)}
                className="text-xs text-neutral-500 hover:text-neutral-800 underline cursor-pointer"
              >
                {language === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
              </button>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={selectorSearch}
                onChange={(e) => setSelectorSearch(e.target.value)}
                placeholder={language === 'bn' ? 'সদস্যের নাম বা পদবী দিয়ে খুঁজুন...' : 'Search member by name, rank or designation...'}
                className="w-full pl-9 pr-4 py-2 bg-white rounded-lg border border-neutral-300 text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#c8102e]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
              {filteredOtherMembers.map((m) => {
                const isCurrent = m.id === currentMember.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      setSelectedMemberOverride(m);
                      setShowMemberPicker(false);
                      if (onSelectMember) onSelectMember(m);
                      // Update URL smoothly
                      const newUrl = `${window.location.pathname}?member=${m.id}`;
                      window.history.replaceState({ path: newUrl }, '', newUrl);
                    }}
                    className={`text-left p-2.5 rounded-lg border text-xs flex items-center justify-between transition-all cursor-pointer ${
                      isCurrent 
                        ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm' 
                        : 'bg-white hover:bg-neutral-100 border-neutral-200 text-neutral-800'
                    }`}
                  >
                    <div className="truncate pr-2">
                      <p className="font-bold truncate">{m.name[language]}</p>
                      <p className={`text-[11px] truncate ${isCurrent ? 'text-amber-300' : 'text-[#c8102e]'}`}>
                        {m.designation[language]}
                      </p>
                    </div>
                    <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded flex-shrink-0 ${
                      isCurrent ? 'bg-neutral-800 text-emerald-400' : 'bg-neutral-100 text-neutral-600'
                    }`}>
                      #{m.rank}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 bg-[#fcfcfd]">
          {/* Official Verification Notice Banner */}
          {currentMember.status === 'removed' ? (
            <div className="bg-red-50 border-2 border-red-300 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                  <X className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-red-950">
                      {language === 'bn' ? 'সদস্যপদ ও দায়িত্ব প্রত্যাহারকৃত / প্যানেল থেকে অপসারিত' : 'Membership Status: REVOKED / REMOVED'}
                    </span>
                    <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded tracking-wider">
                      REVOKED
                    </span>
                  </div>
                  <p className="text-xs text-red-700 mt-0.5 leading-relaxed">
                    {language === 'bn' 
                      ? 'এই ব্যক্তির সদস্যপদ ও দায়িত্ব বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সাপোর্ট ফাউন্ডেশনের কেন্দ্রীয় কার্যনির্বাহী কমিটি কর্তৃক স্থগিত বা প্রত্যাহার করা হয়েছে।' 
                      : 'This member accreditation has been discharged or revoked by the Central Executive Board.'}
                  </p>
                </div>
              </div>

              <span className="px-3 py-1 bg-red-200 text-red-900 rounded font-mono text-xs font-bold">
                INACTIVE
              </span>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-emerald-950">
                      {language === 'bn' ? 'সরকারি ও প্রাতিষ্ঠানিক অনুমোদিত সক্রিয় সদস্য' : 'Official Accredited & Verified Active Member'}
                    </span>
                    <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded tracking-wider">
                      VERIFIED
                    </span>
                  </div>
                  <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                    {language === 'bn' 
                      ? 'এই কিউআর কোড এবং সদস্য প্রোফাইলটি বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশনের অফিসিয়াল ডাটাবেজ থেকে রিয়েল-টাইমে যাচাইকৃত।' 
                      : 'This unique QR code and credentials are authenticated directly against the BLHRSF Central Roster.'}
                  </p>
                </div>
              </div>

              <button
                onClick={handleCopyLink}
                className="px-3.5 py-2 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-emerald-700" />}
                <span>{copied ? (language === 'bn' ? 'লিংক কপি হয়েছে!' : 'Link Copied!') : (language === 'bn' ? 'ভেরিফিকেশন লিংক কপি' : 'Copy Verify Link')}</span>
              </button>
            </div>
          )}

          {/* Main ID Card + QR Layout (2 Columns on MD+) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start" ref={cardPrintRef}>
            
            {/* Left Column: Official Member Identity Profile (7 Cols) */}
            <div className="md:col-span-7 bg-white rounded-2xl border-2 border-neutral-200 shadow-sm p-5 sm:p-6 space-y-5 relative overflow-hidden">
              {/* Decorative Watermark Seal */}
              <div className="absolute right-3 bottom-3 opacity-5 pointer-events-none select-none">
                <OfficialLogo className="w-48 h-48" />
              </div>

              {/* Card Header with BLHRSF branding */}
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <div className="flex items-center gap-2.5">
                  <OfficialLogo className="w-11 h-11 flex-shrink-0" />
                  <div>
                    <span className="text-[11px] font-black tracking-widest text-[#c8102e] uppercase block font-serif">
                      BLHRSF OFFICIAL CREDENTIAL
                    </span>
                    <h3 className="text-xs font-bold text-neutral-800 leading-tight">
                      {language === 'bn' ? 'বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন' : 'Bangladesh Legal & Human Rights Services Foundation'}
                    </h3>
                  </div>
                </div>
                
                <div className="text-right">
                  <span className="inline-block px-2.5 py-1 bg-neutral-900 text-white font-mono text-xs font-bold rounded shadow-xs">
                    {memberCode}
                  </span>
                  <button 
                    onClick={handleCopyMemberId}
                    className="block text-[10px] text-neutral-400 hover:text-neutral-700 mt-0.5 text-right ml-auto cursor-pointer"
                  >
                    {copiedId ? (language === 'bn' ? 'আইডি কপি হয়েছে' : 'ID Copied') : (language === 'bn' ? 'আইডি কপি করুন' : 'Copy ID')}
                  </button>
                </div>
              </div>

              {/* Member Photo & Primary Titles */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                {/* Official Portrait Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-gradient-to-br from-neutral-800 to-neutral-950 border-3 border-amber-400 shadow-md relative flex items-center justify-center">
                    {currentMember.avatarUrl && !avatarLoadError ? (
                      <img
                        src={currentMember.avatarUrl}
                        alt={currentMember.name[language]}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                        onError={() => setAvatarLoadError(true)}
                      />
                    ) : (
                      <span className="text-white font-black text-2xl select-none">
                        {getInitials(currentMember)}
                      </span>
                    )}
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-emerald-600 text-white rounded-full p-1 shadow-md border-2 border-white" title="Verified Badge">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>

                {/* Member Identity Details */}
                <div className="text-center sm:text-left space-y-1 flex-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-[#c8102e] border border-red-200 mb-1">
                    <Award className="w-3 h-3" />
                    <span>{getCategoryLabel(currentMember.category)}</span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-black text-neutral-900 leading-tight">
                    {currentMember.name.bn}
                  </h3>
                  <p className="text-sm font-semibold text-neutral-600">
                    {currentMember.name.en}
                  </p>

                  <div className="pt-1">
                    <p className="text-sm font-black text-[#c8102e]">
                      {currentMember.designation.bn}
                    </p>
                    <p className="text-xs font-semibold text-neutral-500">
                      {currentMember.designation.en}
                    </p>
                  </div>
                </div>
              </div>

              {/* Verified Credential Details Table */}
              <div className="bg-neutral-50 rounded-xl border border-neutral-200 p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                  <span className="text-neutral-500 font-medium">
                    {language === 'bn' ? 'পদমর্যাদা ক্রম / র‍্যাঙ্ক:' : 'Hierarchy Rank:'}
                  </span>
                  <strong className="font-mono text-neutral-900 bg-white px-2 py-0.5 rounded border border-neutral-200">
                    #{currentMember.rank} ({currentMember.rank === 1 ? 'চেয়ারম্যান' : currentMember.rank <= 4 ? 'শীর্ষ নেতৃত্ব' : 'কার্যনির্বাহী'})
                  </strong>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                  <span className="text-neutral-500 font-medium">
                    {language === 'bn' ? 'অনুমোদিত পরিষদ:' : 'Accredited Council:'}
                  </span>
                  <span className="font-bold text-neutral-800">
                    {language === 'bn' ? 'কেন্দ্রীয় কার্যনির্বাহী কমিটি ২০২৬-২০২৮' : 'Central Executive Committee 2026-2028'}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                  <span className="text-neutral-500 font-medium">
                    {language === 'bn' ? 'দাপ্তরিক অবস্থান / অঞ্চল:' : 'Station / Location:'}
                  </span>
                  <span className="font-semibold text-neutral-800 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#c8102e]" />
                    <span>{currentMember.location || (language === 'bn' ? 'ঢাকা, বাংলাদেশ' : 'Dhaka, Bangladesh')}</span>
                  </span>
                </div>

                {currentMember.email && (
                  <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                    <span className="text-neutral-500 font-medium">
                      {language === 'bn' ? 'প্রাতিষ্ঠানিক ইমেইল:' : 'Official Email:'}
                    </span>
                    <a 
                      href={`mailto:${currentMember.email}`}
                      className="font-mono text-neutral-900 hover:text-[#c8102e] hover:underline flex items-center gap-1"
                    >
                      <Mail className="w-3 h-3 text-neutral-400" />
                      <span>{currentMember.email}</span>
                    </a>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-neutral-500 font-medium">
                    {language === 'bn' ? 'সদস্যপদ স্ট্যাটাস:' : 'Membership Status:'}
                  </span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{language === 'bn' ? 'সক্রিয় ও বৈধ (Active & Valid)' : 'Active & Valid'}</span>
                  </span>
                </div>
              </div>

              {/* Security & Verification Seal Note */}
              <div className="flex items-center justify-between text-[11px] text-neutral-500 border-t border-neutral-200 pt-3">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{language === 'bn' ? 'প্রধান কার্যালয়: ১৪ কোর্ট হাউজ স্ট্রীট, জজ কোর্ট, ঢাকা' : 'Head Office: 14 Court House St, Judge Court, Dhaka'}</span>
                </div>
                <span className="font-mono text-[10px] text-neutral-400">blhrsf.bd</span>
              </div>
            </div>

            {/* Right Column: Unique Scannable QR Code & Actions (5 Cols) */}
            <div className="md:col-span-5 bg-white rounded-2xl border-2 border-neutral-200 shadow-sm p-5 sm:p-6 flex flex-col items-center text-center space-y-4">
              <div className="w-full pb-3 border-b border-neutral-200">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-neutral-800">
                  <QrCode className="w-4 h-4 text-[#c8102e]" />
                  <span>{language === 'bn' ? 'সদস্যের নিজস্ব ডিজিটাল QR কোড' : 'Dedicated Member QR Code'}</span>
                </div>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  {language === 'bn' ? 'যেকোনো মোবাইল ক্যামেরা দিয়ে সরাসরি স্ক্যান করুন' : 'Scan with any smartphone camera to open & verify'}
                </p>
              </div>

              {/* QR Code Container with High Contrast & Visual Framing */}
              <div className="p-3 bg-white rounded-2xl border-2 border-neutral-900 shadow-md relative group">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR Code for ${currentMember.name.en}`}
                    className="w-48 h-48 sm:w-56 sm:h-56 object-contain rounded-lg"
                  />
                ) : (
                  <div className="w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center bg-neutral-100 rounded-lg text-neutral-400">
                    <QrCode className="w-12 h-12 animate-pulse" />
                  </div>
                )}
                
                {/* Center Badge in QR Frame */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full border-2 border-[#c8102e] shadow-md flex items-center justify-center pointer-events-none">
                  <OfficialLogo className="w-5 h-5" />
                </div>
              </div>

              {/* Scanned URL Preview */}
              <div className="w-full bg-neutral-50 rounded-lg p-2 border border-neutral-200 text-left">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                  {language === 'bn' ? 'স্ক্যান লিংক URL:' : 'Scanned URL Endpoint:'}
                </span>
                <p className="text-[11px] font-mono text-neutral-800 truncate font-semibold">
                  {verifyUrl}
                </p>
              </div>

              {/* Direct Action Buttons */}
              <div className="w-full space-y-2 pt-1">
                <button
                  onClick={handleDownloadQr}
                  className="w-full py-2.5 px-4 bg-neutral-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>{language === 'bn' ? 'QR কোড ছবি ডাউনলোড করুন' : 'Download QR Code Image'}</span>
                </button>

                <button
                  onClick={handleCopyLink}
                  className="w-full py-2.5 px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-all border border-neutral-300 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4 text-neutral-700" />}
                  <span>{copied ? (language === 'bn' ? 'লিংক সফলভাবে কপি হয়েছে!' : 'Link Copied to Clipboard!') : (language === 'bn' ? 'শেয়ার / ভেরিফিকেশন লিংক কপি' : 'Share / Copy Verification Link')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadIdCardPdf}
                  disabled={isGeneratingPdf}
                  className="w-full py-2.5 px-4 bg-[#c8102e] hover:bg-[#a50d24] text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4 text-amber-200" />
                  <span>
                    {isGeneratingPdf
                      ? (language === 'bn' ? 'আইডি কার্ড PDF তৈরি হচ্ছে...' : 'Generating ID Card PDF...')
                      : (language === 'bn' ? 'অফিসিয়াল আইডি কার্ড PDF ডাউনলোড' : 'Download Official ID Card PDF')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={isGeneratingPdf}
                  className="w-full py-2 px-3 text-neutral-700 hover:text-neutral-900 bg-neutral-50 hover:bg-neutral-100 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-neutral-200 disabled:opacity-60"
                >
                  <Printer className="w-3.5 h-3.5 text-neutral-600" />
                  <span>{language === 'bn' ? 'আইডি কার্ড প্রিন্ট করুন' : 'Print Official ID Card'}</span>
                </button>

                {pdfNotice && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800 flex items-center gap-1.5 text-left">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span className="break-all">{pdfNotice}</span>
                  </div>
                )}
              </div>

              {/* Mobile Scanner Instructions */}
              <div className="w-full text-[11px] text-neutral-500 bg-amber-50/80 border border-amber-200/80 rounded-xl p-3 text-left space-y-1">
                <strong className="block text-amber-900 font-bold">
                  {language === 'bn' ? 'মোবাইল থেকে ব্যবহারের নিয়ম:' : 'How it works on any mobile:'}
                </strong>
                <p className="text-[10px] text-amber-950 leading-relaxed">
                  {language === 'bn'
                    ? '১. যেকোনো অ্যান্ড্রয়েড বা আইফোনের ক্যামেরা খুলুন। ২. এই কিউআর কোডটির ওপর ক্যামেরা তাক করুন। ৩. প্রদর্শিত নোটিফিকেশন লিংকে ক্লিক করলে তাৎক্ষণিক এই ওয়েবসাইটে এসে এই সদস্যের পূর্ণাঙ্গ পরিচয় ও বৈধতা নিশ্চিত হবে।'
                    : '1. Open standard Camera or QR app on any phone. 2. Point camera at this QR code. 3. Tap the link to open this website and immediately verify member details.'}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-neutral-100 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-600 flex-shrink-0">
          <div className="flex items-center gap-2 text-[11px]">
            <PhoneCall className="w-3.5 h-3.5 text-[#c8102e]" />
            <span>
              {language === 'bn' ? 'সরাসরি দপ্তর যাচাই হটলাইন:' : 'Direct Verification Hotline:'}{' '}
              <strong className="font-mono text-neutral-900">+৮৮০১৬৭৬৬৭৭৩৮৯, +৮৮০১৯১২৫৪৯৬৮৩</strong>
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-6 py-2 bg-neutral-900 hover:bg-black text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            {language === 'bn' ? 'সম্পন্ন / বন্ধ করুন' : 'Done / Close'}
          </button>
        </div>
      </div>

      {/* Dedicated Usable Front & Back Official ID Card Print Sheet (PDF Output Only) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div id="id-card-print-portal" className="hidden print:block bg-white text-neutral-900 p-4">
            {/* Sheet Top Title & Cut Instructions */}
            <div className="border-b-2 border-neutral-900 pb-3 mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <OfficialLogo className="w-12 h-12 flex-shrink-0" showShadow={false} />
                <div>
                  <h1 className="text-base font-black text-[#c8102e] leading-tight">
                    বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন (BLHRSF)
                  </h1>
                  <p className="text-[11px] font-semibold text-neutral-700">
                    Official Accredited Identity Card Sheet — Front &amp; Back Printable Card
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono font-black bg-neutral-900 text-white px-2.5 py-1 rounded">
                  {memberCode}
                </div>
                <div className="text-[10px] text-neutral-500 mt-1">
                  Reg No: S-12884 • Status: Active
                </div>
              </div>
            </div>

            <p className="text-[11px] text-neutral-600 text-center mb-6 bg-neutral-50 py-1.5 px-3 rounded border border-neutral-200">
              নির্দেশনা: কাঁচি দিয়ে দাগাঙ্কিত (Dashed) অংশ বরাবর কেটে সম্মুখভাগ ও পশ্চাৎভাগ একত্রে ল্যামিনেট করে বা আইডি কার্ড হোল্ডারে সরাসরি ব্যবহার করুন।
            </p>

            {/* Front & Back Cards Side-by-Side */}
            <div className="flex items-start justify-center gap-8">
              {/* FRONT SIDE OF ID CARD */}
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-2">
                  FRONT SIDE (সম্মুখভাগ)
                </span>
                <div className="p-2 border border-dashed border-neutral-400 rounded-2xl">
                  <div className="w-[272px] h-[432px] rounded-xl border-2 border-neutral-900 bg-white overflow-hidden flex flex-col justify-between relative">
                    {/* Subtle Background Watermark */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                      <OfficialLogo className="w-48 h-48" showShadow={false} />
                    </div>

                    {/* Top Crimson & Navy Institutional Header */}
                    <div>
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
                    <div className="px-4 py-2.5 flex flex-col items-center text-center relative z-10">
                      <div className="relative mb-2.5">
                        <div className="w-24 h-24 rounded-xl overflow-hidden border-3 border-amber-400 bg-neutral-900 flex items-center justify-center shadow">
                          {currentMember.avatarUrl && !avatarLoadError ? (
                            <img
                              src={currentMember.avatarUrl}
                              alt={currentMember.name[language]}
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <span className="text-white font-black text-xl select-none">
                              {getInitials(currentMember)}
                            </span>
                          )}
                        </div>
                        <div className="absolute -bottom-1.5 -right-1.5 bg-emerald-600 text-white rounded-full p-0.5 border-2 border-white">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                      </div>

                      <h2 className="text-[15px] font-black text-neutral-900 leading-tight">
                        {currentMember.name.bn}
                      </h2>
                      <p className="text-[11px] font-bold text-neutral-600 mt-0.5">
                        {currentMember.name.en}
                      </p>

                      <div className="mt-2 bg-[#c8102e] text-white px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wide">
                        {currentMember.designation.bn}
                      </div>
                      <div className="text-[10px] font-semibold text-neutral-500 mt-0.5">
                        {currentMember.designation.en}
                      </div>

                      {/* Member Meta Grid */}
                      <div className="w-full mt-3 bg-neutral-50 border border-neutral-200 rounded-lg p-2 text-[10px] space-y-1 text-left">
                        <div className="flex justify-between">
                          <span className="text-neutral-500">সদস্য আইডি:</span>
                          <strong className="font-mono text-neutral-900">{memberCode}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">পরিষদ মেয়াদ:</span>
                          <strong className="text-neutral-800">২০২৬ - ২০২৮</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">অবস্থান / কর্মস্থল:</span>
                          <strong className="text-neutral-800 truncate max-w-[130px]">
                            {currentMember.location || 'ঢাকা, বাংলাদেশ'}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Signature & Validity Strip */}
                    <div className="px-3 pb-2.5 pt-1 border-t border-neutral-200 bg-neutral-50 flex items-end justify-between relative z-10">
                      <div className="text-[9px] font-bold text-emerald-700 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>VALID &amp; VERIFIED</span>
                      </div>
                      <div className="text-center">
                        <div className="w-24 border-b border-neutral-700 h-4 flex items-center justify-center">
                          <span className="text-[8px] font-serif italic text-neutral-500">Authorized Sign</span>
                        </div>
                        <span className="text-[8.5px] font-bold text-neutral-800 block mt-0.5">
                          চেয়ারম্যান / মহাসচিব
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* BACK SIDE OF ID CARD */}
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-2">
                  BACK SIDE (পশ্চাৎভাগ)
                </span>
                <div className="p-2 border border-dashed border-neutral-400 rounded-2xl">
                  <div className="w-[272px] h-[432px] rounded-xl border-2 border-neutral-900 bg-white overflow-hidden flex flex-col justify-between relative">
                    {/* Top Dark Header */}
                    <div>
                      <div className="bg-neutral-900 pt-2 pb-1 px-3 flex justify-center">
                        <div className="w-10 h-1.5 rounded-full bg-white/80 border border-neutral-400" />
                      </div>
                      <div className="bg-neutral-900 text-white px-3 py-2 text-center border-b-2 border-[#c8102e]">
                        <div className="text-[9px] font-black tracking-widest text-amber-400 uppercase">
                          DIGITAL QR VERIFICATION
                        </div>
                        <div className="text-[10px] text-neutral-300">
                          অনলাইন সত্যতা ও বৈধতা যাচাইকরণ
                        </div>
                      </div>
                    </div>

                    {/* QR Code Center Block */}
                    <div className="px-4 py-2 flex flex-col items-center text-center">
                      <div className="p-2 bg-white border-2 border-neutral-900 rounded-xl relative">
                        {qrDataUrl ? (
                          <img
                            src={qrDataUrl}
                            alt={`QR Code for ${memberCode}`}
                            className="w-36 h-36 object-contain"
                          />
                        ) : null}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full border border-[#c8102e] flex items-center justify-center">
                          <OfficialLogo className="w-4 h-4" showShadow={false} />
                        </div>
                      </div>
                      <p className="text-[9.5px] font-bold text-neutral-800 mt-1.5">
                        স্মার্টফোন ক্যামেরা দিয়ে স্ক্যান করে যাচাই করুন
                      </p>
                      <p className="text-[8px] font-mono text-neutral-500 break-all mt-0.5 px-2">
                        {verifyUrl}
                      </p>
                    </div>

                    {/* Head Office & Emergency Info */}
                    <div className="px-3 space-y-1.5 text-[9.5px] text-neutral-700">
                      <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-2 space-y-1">
                        <div className="font-bold text-neutral-900 text-[10px]">
                          কেন্দ্রীয় কার্যালয় ও হটলাইন:
                        </div>
                        <div>১৪ কোর্ট হাউজ স্ট্রীট, জজ কোর্ট এলাকা, ঢাকা-১১০০</div>
                        <div className="font-mono font-bold text-[#c8102e]">
                          হটলাইন: +৮৮০ ১৬৭৬-৬৭৭৩৮৯, +৮৮০ ১৯১২-৫৪৯৬৮৩
                        </div>
                        <div className="font-mono text-[9px]">
                          Web: https://blhrsf.bd • Email: info@blhrsf.bd
                        </div>
                      </div>

                      <p className="text-[8.5px] text-neutral-500 text-center leading-snug px-1">
                        এই পরিচয়পত্রটি BLHRSF-এর প্রাতিষ্ঠানিক সম্পত্তি। কোথাও পাওয়া গেলে অনুগ্রহ করে নিকটস্থ কার্যালয় অথবা উপরোক্ত হটলাইনে যোগাযোগ করুন।
                      </p>
                    </div>

                    {/* Bottom Crimson Footer Strip */}
                    <div className="bg-[#c8102e] text-white text-center py-1.5 px-2 text-[9px] font-bold tracking-wider">
                      গভঃ রেজিস্ট্রেশন নং: এস-১২৮৮৪ • ন্যায়বিচার • মানবাধিকার
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sheet Bottom Metadata */}
            <div className="mt-6 pt-3 border-t border-neutral-300 flex items-center justify-between text-[10px] text-neutral-500">
              <span>Generated from Official BLHRSF Digital Registry (blhrsf.bd)</span>
              <span>
                Printed: {new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
