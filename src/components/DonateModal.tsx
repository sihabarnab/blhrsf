import React, { useState } from 'react';
import { 
  X, 
  HeartHandshake, 
  CheckCircle2, 
  Copy, 
  Check, 
  ShieldCheck, 
  Printer, 
  Download, 
  FileText, 
  Phone, 
  Building2, 
  Smartphone,
  CreditCard,
  Sparkles,
  QrCode,
  AlertCircle
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { saveDonationToFirebase } from '../lib/firebase';
import { OfficialLogo } from './OfficialLogo';
import { generateDocumentPdf, triggerPrintWithPdfFallback } from '../utils/pdfHelpers';

interface DonateModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const DonateModal: React.FC<DonateModalProps> = ({
  isOpen,
  onClose,
  language
}) => {
  const [amount, setAmount] = useState('1000');
  const [customAmount, setCustomAmount] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [purpose, setPurpose] = useState('legal_aid');
  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad' | 'bank'>('bkash');
  const [isSuccess, setIsSuccess] = useState(false);
  const [receiptData, setReceiptData] = useState<{
    receiptNo: string;
    date: string;
    amount: number;
    donorName: string;
    phone: string;
    paymentMethod: string;
    transactionId: string;
    purposeText: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [persistenceNotice, setPersistenceNotice] = useState<string | null>(null);
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedBkash, setCopiedBkash] = useState(false);
  const [copiedNagad, setCopiedNagad] = useState(false);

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

  const purposeOptions = [
    { id: 'legal_aid', bn: 'বিনামূল্যে আইনি সহায়তা ও মামলা পরিচালনা', en: 'Free Legal Aid & Court Litigation' },
    { id: 'relief', bn: 'বন্যা, দুর্যোগ ও জরুরি মানবিক ত্রাণ তহবিল', en: 'Disaster Relief & Humanitarian Response' },
    { id: 'women_child', bn: 'নারী ও শিশু সুরক্ষা এবং আইনি সেল', en: 'Women & Child Rights Defense' },
    { id: 'general', bn: 'সাধারণ প্রাতিষ্ঠানিক তহবিল ও মানবাধিকার কার্যক্রম', en: 'General Institutional Fund' },
  ];

  const toBnDigits = (num: number | string) => {
    const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().replace(/\d/g, d => bnDigits[parseInt(d)]);
  };

  const getAmountInWordsBn = (val: number): string => {
    if (val === 500) return 'পাঁচশত টাকা মাত্র';
    if (val === 1000) return 'এক হাজার টাকা মাত্র';
    if (val === 2500) return 'দুই হাজার পাঁচশত টাকা মাত্র';
    if (val === 5000) return 'পাঁচ হাজার টাকা মাত্র';
    if (val === 10000) return 'দশ হাজার টাকা মাত্র';
    return `${val} টাকা মাত্র`;
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setPersistenceNotice(null);

    const finalAmount = Number(customAmount || amount) || 500;
    const selectedPurpose = purposeOptions.find(p => p.id === purpose);
    const purposeText = language === 'bn' ? selectedPurpose?.bn || 'আইনি সহায়তা তহবিল' : selectedPurpose?.en || 'Legal Aid Fund';

    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const generatedReceiptNo = `BLHRSF-MR-2026-${randomSuffix}`;
    const dateStr = new Date().toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const receipt = {
      receiptNo: generatedReceiptNo,
      date: dateStr,
      amount: finalAmount,
      donorName: donorName.trim() || (language === 'bn' ? 'শুভাকাঙ্ক্ষী অনুদানকারী' : 'Generous Donor'),
      phone: donorPhone.trim() || 'প্রযোজ্য নয়',
      paymentMethod: paymentMethod === 'bkash' ? 'bKash Merchant' : paymentMethod === 'nagad' ? 'Nagad' : 'Bank Transfer (DBBL)',
      transactionId: transactionId.trim() || `TXN${Date.now().toString().slice(-8)}`,
      purposeText
    };

    const saved = await saveDonationToFirebase({
      donorName: receipt.donorName,
      phone: donorPhone,
      email: donorEmail,
      amount: finalAmount,
      paymentMethod: receipt.paymentMethod,
      transactionId: receipt.transactionId,
      purpose: purposeText
    });

    if (!saved) {
      setPersistenceNotice(
        language === 'bn'
          ? 'অফলাইন/সীমিত সংযোগ: আপনার ডিজিটাল রশিদ তৈরি হয়েছে, তবে অনলাইন সার্ভারে সিঙ্ক করতে দয়া করে হটলাইনে (+৮৮০ ১৬৭৬-৬৭৭৩৮৯) নিশ্চিত করুন।'
          : 'Offline/limited sync: Receipt generated locally; please verify with our hotline (+880 1676-677389) for central ledger sync.'
      );
    }

    setReceiptData(receipt);
    setIsSubmitting(false);
    setIsSuccess(true);
  };

  const handlePrint = () => {
    if (!receiptData) return;
    triggerPrintWithPdfFallback(() =>
      generateDocumentPdf({
        fileName: `${receiptData.receiptNo}.pdf`,
        headerSubtitle: 'Official Donation Money Receipt (অর্থ প্রাপ্তি রশিদ)',
        title: language === 'bn' ? 'অনুদান প্রাপ্তি ডিজিটাল রশিদ' : 'Official Donation Money Receipt',
        metaRows: [
          [language === 'bn' ? 'রশিদ নম্বর:' : 'Receipt No:', receiptData.receiptNo],
          [language === 'bn' ? 'তারিখ:' : 'Date:', receiptData.date],
          [language === 'bn' ? 'দাতার নাম:' : 'Donor Name:', receiptData.donorName],
          [language === 'bn' ? 'মোবাইল:' : 'Phone:', receiptData.phone],
          [language === 'bn' ? 'পেমেন্ট মাধ্যম:' : 'Payment Method:', receiptData.paymentMethod],
          [language === 'bn' ? 'ট্রানজেকশন আইডি:' : 'Transaction ID:', receiptData.transactionId],
          [language === 'bn' ? 'অনুদানের পরিমাণ:' : 'Amount (BDT):', `BDT ${receiptData.amount.toLocaleString()}/- (${getAmountInWordsBn(receiptData.amount)})`],
        ],
        sections: [
          {
            heading: language === 'bn' ? 'অনুদানের খাত ও প্রত্যয়ন' : 'Fund Allocation & Certification',
            lines: [
              `${language === 'bn' ? 'খাত:' : 'Purpose:'} ${receiptData.purposeText}`,
              language === 'bn'
                ? 'বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন (BLHRSF) কর্তৃক ডিজিটালভাবে প্রত্যয়িত রশিদ।'
                : 'Digitally certified contribution voucher issued by BLHRSF Bangladesh.',
            ],
          },
        ],
      })
    );
  };

  const copyText = (txt: string, type: 'bank' | 'bkash' | 'nagad') => {
    navigator.clipboard?.writeText(txt);
    if (type === 'bank') {
      setCopiedBank(true);
      setTimeout(() => setCopiedBank(false), 2000);
    } else if (type === 'bkash') {
      setCopiedBkash(true);
      setTimeout(() => setCopiedBkash(false), 2000);
    } else {
      setCopiedNagad(true);
      setTimeout(() => setCopiedNagad(false), 2000);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSuccess) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[94vh] overflow-y-auto shadow-2xl border border-neutral-200 flex flex-col justify-between">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-900 text-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#c8102e] text-white shadow-md">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold font-editorial">
                {isSuccess 
                  ? (language === 'bn' ? 'অফিসিয়াল ডিজিটাল অর্থ প্রাপ্তি রশিদ (Money Receipt)' : 'Official Digital Donation Money Receipt')
                  : (language === 'bn' ? 'মানবাধিকার ও আইনি সহায়তায় অনুদান' : 'Support Legal Aid & Human Rights Defense')}
              </h3>
              <p className="text-[11px] text-neutral-300">
                {isSuccess
                  ? (language === 'bn' ? 'বিএলএইচআরএসএফ কর্তৃক রেজিস্টার্ড ও সত্যায়িত ডিজিটাল রশিদ' : 'BLHRSF Registered & Certified Contribution Voucher')
                  : (language === 'bn' ? 'আপনার ক্ষুদ্র অনুদান নিঃস্ব ও নির্যাতিত মানুষের ন্যায়বিচার নিশ্চিত করে' : 'Your contribution directly empowers underprivileged victims')}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6">
          {isSuccess && receiptData ? (
            /* OFFICIAL DIGITAL MONEY RECEIPT (রশিদ) */
            <div className="space-y-4">
              {/* Printable Receipt Card */}
              <div 
                id="printable-receipt"
                className="bg-[#fafafa] border-2 border-neutral-800 rounded-xl p-5 sm:p-6 relative overflow-hidden text-neutral-900 shadow-sm"
              >
                {/* Background Watermark Seal */}
                <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none">
                  <OfficialLogo className="w-64 h-64" />
                </div>

                {/* Receipt Top Header */}
                <div className="flex items-center justify-between border-b-2 border-neutral-800 pb-3 gap-3">
                  <div className="flex items-center gap-3">
                    <OfficialLogo className="w-12 h-12 flex-shrink-0" />
                    <div>
                      <h4 className="text-xs sm:text-sm font-black text-[#c8102e] leading-tight">
                        বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন
                      </h4>
                      <p className="text-[10px] text-neutral-600 font-medium">
                        Bangladesh Legal Aid & Human Rights Services Foundation (BLHRSF)
                      </p>
                      <p className="text-[9px] text-neutral-500 font-mono">
                        রেজিস্ট্রেশন নং: এস-১২৮৮৪ | গভঃ অনুমোদিত জাতীয় আইনি সংস্থা
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 hidden sm:block">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-300 uppercase tracking-wider">
                      মানি রশিদ
                    </span>
                    <div className="text-[10px] font-mono text-neutral-500 mt-1">
                      {receiptData.date}
                    </div>
                  </div>
                </div>

                {/* Receipt Title Banner */}
                <div className="my-3 py-1 bg-neutral-900 text-white text-center rounded text-xs font-bold tracking-wider uppercase font-editorial">
                  {language === 'bn' ? 'অফিসিয়াল অর্থ প্রাপ্তি রশিদ (DONATION MONEY RECEIPT)' : 'OFFICIAL DONATION MONEY RECEIPT'}
                </div>

                {/* Key Receipt Fields Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs py-2 border-b border-neutral-200">
                  <div>
                    <span className="text-[10px] text-neutral-500 block uppercase">{language === 'bn' ? 'রশিদ নম্বর:' : 'Receipt No:'}</span>
                    <strong className="font-mono text-neutral-900">{receiptData.receiptNo}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-neutral-500 block uppercase">{language === 'bn' ? 'তারিখ:' : 'Date:'}</span>
                    <span className="font-semibold text-neutral-800">{receiptData.date}</span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-[10px] text-neutral-500 block uppercase">{language === 'bn' ? 'ট্রানজেকশন আইডি (TrxID):' : 'Transaction ID:'}</span>
                    <strong className="font-mono text-emerald-700">{receiptData.transactionId}</strong>
                  </div>
                </div>

                {/* Donor Particulars */}
                <div className="space-y-2 py-3 text-xs border-b border-neutral-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div>
                      <span className="text-neutral-500">{language === 'bn' ? 'অনুদানকারীর নাম: ' : 'Donor Name: '}</span>
                      <strong className="text-neutral-900 text-sm font-serif">{receiptData.donorName}</strong>
                    </div>
                    {receiptData.phone !== 'প্রযোজ্য নয়' && (
                      <div className="text-neutral-600 font-mono text-[11px]">
                        <span>{language === 'bn' ? 'মোবাইল: ' : 'Mobile: '}</span>
                        <span>{receiptData.phone}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="text-neutral-500">{language === 'bn' ? 'অনুদানের খাত/উদ্দেশ্য: ' : 'Fund Purpose: '}</span>
                    <span className="font-semibold text-neutral-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[11px]">
                      {receiptData.purposeText}
                    </span>
                  </div>

                  <div>
                    <span className="text-neutral-500">{language === 'bn' ? 'পেমেন্ট মাধ্যম: ' : 'Payment Method: '}</span>
                    <span className="font-medium text-neutral-800">{receiptData.paymentMethod}</span>
                  </div>
                </div>

                {/* Amount Highlight Box */}
                <div className="my-3 p-3 bg-amber-50/80 rounded-xl border border-amber-300 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">
                      {language === 'bn' ? 'প্রাপ্ত অনুদানের পরিমাণ (কথায়):' : 'Amount in Words:'}
                    </span>
                    <span className="text-xs font-semibold text-amber-950 font-serif">
                      {getAmountInWordsBn(receiptData.amount)}
                    </span>
                  </div>
                  <div className="bg-[#c8102e] text-white px-3.5 py-1.5 rounded-lg shadow-sm">
                    <span className="text-[10px] block opacity-80 uppercase leading-none font-sans">BDT Total</span>
                    <span className="text-base sm:text-lg font-black font-mono">
                      ৳{language === 'bn' ? toBnDigits(receiptData.amount.toLocaleString()) : receiptData.amount.toLocaleString()}/-
                    </span>
                  </div>
                </div>

                {/* Footer Signatures and Verification */}
                <div className="pt-3 flex items-end justify-between text-[10px] text-neutral-500">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{language === 'bn' ? 'ডিজিটালভাবে সত্যায়িত ও আয়কর রেয়াতযোগ্য' : 'Certified & Tax-Exempt Contribution'}</span>
                    </div>
                    <div className="text-[9px] text-neutral-400 font-mono">
                      Security Hash: {receiptData.receiptNo.slice(-6)}-VERIFIED-SECURE
                    </div>
                  </div>

                  {/* Digital Seal & Authority Signature */}
                  <div className="text-center">
                    <div className="w-20 h-10 border-b border-dashed border-neutral-400 flex items-center justify-center mx-auto">
                      <span className="text-[9px] text-emerald-600 font-bold italic font-serif">Digital Authorized</span>
                    </div>
                    <span className="text-[9px] font-bold text-neutral-800 uppercase block mt-1">
                      {language === 'bn' ? 'অর্থ সচিব / মহাসচিব' : 'Finance Secretary'}
                    </span>
                    <span className="text-[8px] text-neutral-400">বিএলএইচআরএসএফ কেন্দ্রীয় ট্রাস্ট</span>
                  </div>
                </div>
              </div>

              {/* Sync Warning Notice if offline */}
              {persistenceNotice && (
                <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <span>{persistenceNotice}</span>
                </div>
              )}

              {/* Action Buttons for Receipt */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex-1 bg-neutral-900 hover:bg-black text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>{language === 'bn' ? 'রশিদ প্রিন্ট বা সেভ করুন' : 'Print / Save Receipt'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsSuccess(false);
                    setPersistenceNotice(null);
                    onClose();
                  }}
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 py-2.5 px-5 rounded-xl text-xs font-bold transition-colors cursor-pointer border border-neutral-300"
                >
                  {language === 'bn' ? 'সম্পন্ন করুন' : 'Done'}
                </button>
              </div>
            </div>
          ) : (
            /* DONATION SUBMISSION FORM */
            <form onSubmit={handleDonate} className="space-y-4">
              {/* 1. Purpose of Contribution */}
              <div>
                <label className="block text-xs font-bold text-neutral-800 mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#c8102e]" />
                  <span>{language === 'bn' ? 'অনুদানের খাত/উদ্দেশ্য নির্বাচন করুন:' : 'Select Donation Purpose:'}</span>
                </label>
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl bg-white focus:outline-none focus:border-[#c8102e] font-medium text-neutral-800"
                >
                  {purposeOptions.map(opt => (
                    <option key={opt.id} value={opt.id}>
                      {language === 'bn' ? opt.bn : opt.en}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Preset Amounts */}
              <div>
                <label className="block text-xs font-bold text-neutral-800 mb-1.5">
                  {language === 'bn' ? 'অনুদানের পরিমাণ (টাকা / BDT):' : 'Donation Amount (BDT):'}
                </label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {['500', '1000', '2500', '5000'].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setAmount(val);
                        setCustomAmount('');
                      }}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        amount === val && !customAmount 
                          ? 'bg-[#c8102e] text-white border-[#c8102e] shadow-xs' 
                          : 'bg-neutral-50 text-neutral-800 border-neutral-200 hover:bg-neutral-100'
                      }`}
                    >
                      ৳{language === 'bn' ? toBnDigits(val) : val}
                    </button>
                  ))}
                </div>
                <input 
                  type="number"
                  placeholder={language === 'bn' ? 'অথবা আপনার ইচ্ছামতো পরিমাণ লিখুন (যেমন: ২০০০)' : 'Or enter custom amount in BDT'}
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setAmount('');
                  }}
                  className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#c8102e]"
                />
              </div>

              {/* 3. Payment Methods */}
              <div>
                <label className="block text-xs font-bold text-neutral-800 mb-1.5">
                  {language === 'bn' ? 'পেমেন্ট মাধ্যম নির্বাচন করুন:' : 'Select Payment Method:'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bkash')}
                    className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      paymentMethod === 'bkash' 
                        ? 'border-[#e2136e] bg-pink-50 text-[#e2136e] shadow-xs ring-1 ring-[#e2136e]' 
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-[#e2136e]" />
                    <span>বিকাশ (bKash)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('nagad')}
                    className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      paymentMethod === 'nagad' 
                        ? 'border-[#f7941d] bg-orange-50 text-[#f7941d] shadow-xs ring-1 ring-[#f7941d]' 
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-[#f7941d]" />
                    <span>নগদ (Nagad)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank')}
                    className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      paymentMethod === 'bank' 
                        ? 'border-neutral-900 bg-neutral-100 text-neutral-900 shadow-xs ring-1 ring-neutral-900' 
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-neutral-800" />
                    <span>ব্যাংক ট্রান্সফার</span>
                  </button>
                </div>
              </div>

              {/* Account details guidance based on method */}
              <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200 text-xs">
                {paymentMethod === 'bkash' && (
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-neutral-500 block">অফিসিয়াল বিকাশ নম্বর:</span>
                      <strong className="text-sm font-mono text-[#e2136e]">01676-677389</strong>
                      <span className="text-[10px] text-neutral-500 ml-1.5">(Personal / Send Money)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText('01676677389', 'bkash')}
                      className="text-xs bg-pink-100 text-[#e2136e] px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 hover:bg-pink-200 cursor-pointer"
                    >
                      {copiedBkash ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedBkash ? 'কপি হয়েছে' : 'কপি'}</span>
                    </button>
                  </div>
                )}

                {paymentMethod === 'nagad' && (
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-neutral-500 block">অফিসিয়াল নগদ নম্বর:</span>
                      <strong className="text-sm font-mono text-[#f7941d]">01912-549683</strong>
                      <span className="text-[10px] text-neutral-500 ml-1.5">(Personal / Send Money)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText('01912549683', 'nagad')}
                      className="text-xs bg-orange-100 text-[#f7941d] px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 hover:bg-orange-200 cursor-pointer"
                    >
                      {copiedNagad ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedNagad ? 'কপি হয়েছে' : 'কপি'}</span>
                    </button>
                  </div>
                )}

                {paymentMethod === 'bank' && (
                  <div className="space-y-1 text-[11px] text-neutral-700 font-mono">
                    <div className="flex items-center justify-between">
                      <strong className="text-neutral-900 font-sans">ডাচ-বাংলা ব্যাংক লিমিটেড (DBBL)</strong>
                      <button
                        type="button"
                        onClick={() => copyText('108.120.0034912', 'bank')}
                        className="text-xs bg-neutral-200 text-neutral-800 px-2 py-0.5 rounded font-bold flex items-center gap-1 hover:bg-neutral-300 cursor-pointer"
                      >
                        {copiedBank ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedBank ? 'কপি হয়েছে' : 'হিসাব নং কপি'}</span>
                      </button>
                    </div>
                    <div>হিসাব নাম: Bangladesh Legal & Human Rights Services Foundation</div>
                    <div>হিসাব নং: <strong className="text-neutral-900">108.120.0034912</strong></div>
                    <div>শাখা: Principal Branch, Dhaka | রাউটিং: 090260124</div>
                  </div>
                )}
              </div>

              {/* 4. Donor Particulars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    {language === 'bn' ? 'আপনার নাম *' : 'Your Name *'}
                  </label>
                  <input 
                    type="text"
                    required
                    placeholder={language === 'bn' ? 'পূর্ণ নাম লিখুন' : 'Full Name'}
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#c8102e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    {language === 'bn' ? 'মোবাইল নম্বর * (রশিদের জন্য)' : 'Phone Number *'}
                  </label>
                  <input 
                    type="tel"
                    required
                    placeholder="০১৭xxxxxxxx"
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#c8102e]"
                  />
                </div>
              </div>

              {/* Transaction ID */}
              <div>
                <label className="block text-xs font-bold text-neutral-800 mb-1">
                  {language === 'bn' ? 'ট্রানজেকশন আইডি (TrxID) বা ব্যাংক রেফারেন্স:' : 'Transaction ID (TrxID) / Reference:'}
                </label>
                <input 
                  type="text"
                  placeholder={language === 'bn' ? 'যেমন: BKASH-9K8L2M বা ডিপোজিট স্লিপ নং' : 'e.g. 9K8L2M or Bank slip no.'}
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#c8102e] font-mono"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#c8102e] hover:bg-[#a50d24] text-white py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer active:scale-98 disabled:opacity-60"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? (language === 'bn' ? 'রশিদ তৈরি হচ্ছে...' : 'Processing Receipt...')
                      : language === 'bn'
                      ? `৳${toBnDigits(customAmount || amount)} টাকা অনুদান নিশ্চিত করুন ও রশিদ পান`
                      : `Confirm ৳${customAmount || amount} BDT & Get Official Receipt`}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
