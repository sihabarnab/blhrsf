import React, { useState } from 'react';
import { MessageCircle, Phone, X, Shield, Send, CheckCheck, Clock } from 'lucide-react';
import { Language } from '../types';

interface FloatingWhatsAppProps {
  language: Language;
  onOpenLegalAid?: () => void;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({
  language,
  onOpenLegalAid
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');

  const officialNumber = '8801676677389'; // Primary official hotline WhatsApp
  const displayPhone = '+৮৮০ ১৬৭৬-৬৭৭৩৮৯';

  const defaultTemplates = [
    {
      label: language === 'bn' ? '⚖️ ফ্রি আইনি পরামর্শ চাই' : '⚖️ Need Legal Counsel',
      text: language === 'bn'
        ? 'আসসালামু আলাইকুম, আমি বিএলএইচআরএসএফ থেকে বিনামূল্যে আইনি পরামর্শ ও সহায়তা পেতে চাই।'
        : 'Hello BLHRSF, I would like to seek free legal consultation and assistance.'
    },
    {
      label: language === 'bn' ? '🚨 মানবাধিকার লঙ্ঘন অভিযোগ' : '🚨 Report Violation',
      text: language === 'bn'
        ? 'জরুরি অভিযোগ: আমার এলাকায় একটি মানবাধিকার লঙ্ঘনের ঘটনা ঘটেছে, আইনি হস্তক্ষেপ প্রয়োজন।'
        : 'Urgent: A human rights violation occurred in my area, urgent legal intervention needed.'
    },
    {
      label: language === 'bn' ? '🤝 পারিবারিক সালিশ / ADR' : '🤝 Dispute Mediation',
      text: language === 'bn'
        ? 'পারিবারিক বিরোধ নিষ্পত্তির বিষয়ে ফাউন্ডেশনের সালিশ বোর্ডের সহায়তা প্রয়োজন।'
        : 'I need assistance from the Foundation Mediation Board for family dispute resolution.'
    }
  ];

  const handleSend = (text: string) => {
    const encoded = encodeURIComponent(text.trim() || 'আসসালামু আলাইকুম, বিএলএইচআরএসএফ ফাউন্ডেশনের আইনি সহায়তা সম্পর্কে জানতে চাই।');
    const url = `https://wa.me/${officialNumber}?text=${encoded}`;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <aside aria-label="WhatsApp Helpline" className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 select-none">
      {/* Interactive Chat Popup */}
      {isOpen && (
        <div className="mb-3 w-[320px] sm:w-[350px] bg-white rounded-2xl shadow-2xl border border-emerald-100 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-white p-0.5 shadow-md flex items-center justify-center overflow-hidden">
                  <img 
                    src="/assets/aistudio/logo_2df543a2.png" 
                    alt="BLHRSF Logo" 
                    className="w-full h-full object-contain rounded-full"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/logo.png';
                    }}
                  />
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full"></span>
              </div>
              <div>
                <h4 className="font-bold text-sm leading-tight flex items-center gap-1.5">
                  <span>BLHRSF হেল্পলাইন</span>
                  <span className="text-[10px] bg-emerald-800/80 px-1.5 py-0.5 rounded text-emerald-200">২৪/৭ লাইভ</span>
                </h4>
                <p className="text-[11px] text-emerald-100 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{language === 'bn' ? 'আইনি কর্মকর্তা সক্রিয় আছেন' : 'Legal Officer Online'}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-700/60 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 bg-neutral-50/70 max-h-[380px] overflow-y-auto space-y-3.5">
            {/* Automated Greeting Bubble */}
            <div className="bg-white p-3 rounded-2xl rounded-tl-xs shadow-xs border border-neutral-200/80 text-xs text-neutral-800 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] text-neutral-600 font-bold">
                <span className="flex items-center gap-1 text-emerald-700">
                  <Shield className="w-3 h-3 text-emerald-600" />
                  বাংলাদেশ লিগ্যাল এইড ফাউন্ডেশন
                </span>
                <span>এখন</span>
              </div>
              <p className="leading-relaxed">
                {language === 'bn'
                  ? 'আসসালামু আলাইকুম! মানবাধিকার লঙ্ঘন, পারিবারিক বিরোধ বা বিনামূল্যে আইনি পরামর্শের জন্য আমাদের সরাসরি বার্তা দিন।'
                  : 'Welcome! Connect directly with our legal aid desk for pro-bono defense and human rights consultation.'}
              </p>
            </div>

            {/* Quick Template Chips */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
                {language === 'bn' ? 'দ্রুত মেসেজ নির্বাচন করুন:' : 'Select quick message:'}
              </div>
              <div className="flex flex-col gap-1.5">
                {defaultTemplates.map((tpl, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(tpl.text)}
                    className="text-left text-xs bg-white hover:bg-emerald-50 hover:border-emerald-300 text-neutral-800 hover:text-emerald-900 p-2.5 rounded-xl border border-neutral-200 transition-all flex items-center justify-between group shadow-2xs cursor-pointer"
                  >
                    <span className="font-medium">{tpl.label}</span>
                    <Send className="w-3.5 h-3.5 text-neutral-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Input */}
            <div className="pt-1">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder={language === 'bn' ? 'আপনার কথা লিখুন...' : 'Type your message...'}
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customMsg.trim()) {
                      handleSend(customMsg);
                    }
                  }}
                  className="flex-1 text-xs px-3 py-2 bg-white rounded-xl border border-neutral-300 focus:outline-none focus:border-emerald-500 text-neutral-900"
                />
                <button
                  onClick={() => handleSend(customMsg)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-xl transition-colors cursor-pointer shadow-sm"
                  title="Send via WhatsApp"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Direct Call Alternative */}
            <div className="pt-2 border-t border-neutral-200 flex items-center justify-between text-xs">
              <a
                href={`tel:+${officialNumber}`}
                className="text-neutral-700 hover:text-emerald-700 font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>সরাসরি কল: {displayPhone}</span>
              </a>

              {onOpenLegalAid && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenLegalAid();
                  }}
                  className="text-xs text-[#c8102e] hover:underline font-bold"
                >
                  {language === 'bn' ? 'ফর্ম পূরণ' : 'Open Form'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Main WhatsApp Button (Bip-Bip Radar Pulse without text) */}
      <div className="relative flex items-center justify-center">
        {/* Radar Sonar Beep / Bip-Bip Waves */}
        {!isOpen && (
          <>
            <span className="absolute inline-flex h-14 w-14 rounded-full bg-emerald-400 opacity-70 animate-ping duration-1000 pointer-events-none" />
            <span className="absolute -inset-1.5 rounded-full bg-emerald-500/25 animate-pulse pointer-events-none" />
          </>
        )}

        {/* WhatsApp Icon Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open WhatsApp Support"
          className="relative w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-2xl shadow-emerald-950/50 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer border-2 border-white/90"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <MessageCircle className="w-7 h-7 fill-white/30" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#c8102e] text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-pulse">
                ১
              </span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
