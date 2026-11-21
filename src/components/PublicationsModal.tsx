import React, { useState } from 'react';
import { X, FileText, Download, BookOpen, Calendar, Layers } from 'lucide-react';
import { Publication, Language } from '../types';
import { samplePublications } from '../data/publications';
import { translations } from '../data/translations';

interface PublicationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const PublicationsModal: React.FC<PublicationsModalProps> = ({
  isOpen,
  onClose,
  language
}) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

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

  const handleDownload = (id: string) => {
    setDownloadingId(id);
    setTimeout(() => {
      setDownloadingId(null);
      setDownloadedId(id);
      setTimeout(() => setDownloadedId(null), 3000);
    }, 600);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-neutral-200 flex flex-col justify-between">
        {/* Header */}
        <div className="p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-900 text-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#c8102e] text-white">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-editorial">
                {language === 'bn' ? 'বিএলএইচআরএসএফ বার্ষিক প্রতিবেদন ও প্রকাশনা সম্ভার' : 'BLHRSF Publications & Research Compendiums'}
              </h3>
              <p className="text-xs text-neutral-300">
                {language === 'bn' ? 'মানবাধিকার সমীক্ষা, বার্ষিক রিপোর্ট ও আইনি নির্দেশিকা' : 'Human rights surveys, annual situation reports & legal manuals'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {samplePublications.map(pub => (
              <div 
                key={pub.id}
                className="bg-neutral-50 rounded-xl overflow-hidden border border-neutral-200 shadow-2xs flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-neutral-200">
                    <img 
                      src={pub.coverImage} 
                      alt={pub.title[language]} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-2 right-2 bg-neutral-950/80 text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                      {pub.pages} {language === 'bn' ? 'পৃষ্ঠা' : 'Pages'} • {pub.fileSize}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#c8102e]">
                      <Calendar className="w-3 h-3" />
                      <span>{pub.year} Edition</span>
                    </div>

                    <h4 className="text-sm font-bold text-neutral-900 font-editorial leading-snug">
                      {pub.title[language]}
                    </h4>

                    <p className="text-xs text-neutral-600 line-clamp-3">
                      {pub.description[language]}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <button
                    onClick={() => handleDownload(pub.id)}
                    disabled={downloadingId === pub.id}
                    className={`w-full text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      downloadedId === pub.id 
                        ? 'bg-emerald-700 text-white' 
                        : 'bg-neutral-900 hover:bg-black text-white'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {downloadingId === pub.id 
                        ? (language === 'bn' ? 'ডাউনলোড হচ্ছে...' : 'Downloading...') 
                        : downloadedId === pub.id
                        ? (language === 'bn' ? 'ডাউনলোড সম্পন্ন ✓' : 'Downloaded ✓')
                        : (language === 'bn' ? 'পিডিএফ ডাউনলোড' : 'Download PDF')}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
