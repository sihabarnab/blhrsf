import React from 'react';
import { Gavel, ShieldAlert, SearchCheck, ArrowRight, Shield, PhoneCall } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';

interface QuickActionHubProps {
  language: Language;
  onOpenLegalAid: () => void;
  onOpenViolationReport: () => void;
  onOpenCaseTracker: () => void;
}

export const QuickActionHub: React.FC<QuickActionHubProps> = ({
  language,
  onOpenLegalAid,
  onOpenViolationReport,
  onOpenCaseTracker
}) => {
  const t = translations[language];

  return (
    <section className="bg-neutral-100 py-8 border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Free Legal Aid Request */}
          <div className="bg-white rounded-xl p-6 border border-neutral-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-neutral-900 text-amber-400 rounded-lg flex items-center justify-center">
                <Gavel className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900 font-editorial">
                {t.quickActions.legalAidTitle}
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-sans-ui">
                {t.quickActions.legalAidDesc}
              </p>
            </div>

            <div className="pt-4 mt-2 border-t border-neutral-100">
              <button
                id="quick-hub-legal-aid-btn"
                onClick={onOpenLegalAid}
                className="w-full bg-neutral-900 hover:bg-black text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>{t.quickActions.legalAidBtn}</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </button>
            </div>
          </div>

          {/* Card 2: Report Human Rights Violation */}
          <div className="bg-white rounded-xl p-6 border border-neutral-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between border-t-4 border-t-[#c8102e]">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-red-50 text-[#c8102e] rounded-lg flex items-center justify-center border border-red-100">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900 font-editorial">
                {t.quickActions.reportViolationTitle}
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-sans-ui">
                {t.quickActions.reportViolationDesc}
              </p>
            </div>

            <div className="pt-4 mt-2 border-t border-neutral-100">
              <button
                id="quick-hub-report-violation-btn"
                onClick={onOpenViolationReport}
                className="w-full bg-[#c8102e] hover:bg-[#a50d24] text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center justify-between transition-colors shadow-sm cursor-pointer"
              >
                <span>{t.quickActions.reportViolationBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 3: Track Existing Case / Status Lookup */}
          <div className="bg-white rounded-xl p-6 border border-neutral-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-amber-50 text-amber-700 rounded-lg flex items-center justify-center border border-amber-200">
                <SearchCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900 font-editorial">
                {t.quickActions.trackCaseTitle}
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-sans-ui">
                {t.quickActions.trackCaseDesc}
              </p>
            </div>

            <div className="pt-4 mt-2 border-t border-neutral-100">
              <button
                id="quick-hub-track-case-btn"
                onClick={onOpenCaseTracker}
                className="w-full bg-neutral-800 hover:bg-neutral-900 text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>{t.quickActions.trackCaseBtn}</span>
                <ArrowRight className="w-4 h-4 text-amber-300" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
