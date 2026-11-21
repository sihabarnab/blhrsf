import React, { useState, useRef, useEffect } from 'react';
import { 
  Scale, 
  ShieldAlert, 
  Users, 
  PhoneCall, 
  Gavel, 
  HeartHandshake, 
  FileCheck, 
  Calendar, 
  MapPin, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles,
  ExternalLink,
  LifeBuoy,
  BookOpen,
  Award,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  MoveHorizontal
} from 'lucide-react';
import { Language, FoundationService, FoundationEvent } from '../types';
import { foundationServices, foundationEvents } from '../data/services';
import { translations } from '../data/translations';

interface ServicesSectionProps {
  language: Language;
  onOpenLegalAid: () => void;
  onOpenViolationReport: () => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  language,
  onOpenLegalAid,
  onOpenViolationReport
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeServiceModal, setActiveServiceModal] = useState<FoundationService | null>(null);
  const [activeEventModal, setActiveEventModal] = useState<FoundationEvent | null>(null);

  // Slider State
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const t = translations[language];

  const categories = [
    { id: 'all', label: language === 'bn' ? 'সকল সেবাসমূহ' : 'All Services' },
    { id: 'mediation', label: language === 'bn' ? 'পারিবারিক সালিশ ও ADR' : 'Family Dispute & ADR' },
    { id: 'legal_aid', label: language === 'bn' ? 'ফ্রি আইনি পরামর্শ' : 'Free Legal Aid' },
    { id: 'women_child', label: language === 'bn' ? 'নারী ও শিশু সুরক্ষা' : 'Women & Child' },
    { id: 'awareness', label: language === 'bn' ? 'আইন সচেতনতা ও কর্মশালা' : 'Awareness Campaigns' },
  ];

  const filteredServices = foundationServices.filter((service) => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'mediation') return service.id === 'service-1';
    if (selectedCategory === 'legal_aid') return service.id === 'service-2' || service.id === 'service-3';
    if (selectedCategory === 'women_child') return service.id === 'service-4';
    if (selectedCategory === 'awareness') return service.id === 'service-5' || service.id === 'service-6';
    return true;
  });

  // Calculate slide index from scroll position
  const handleScroll = () => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setCanScrollLeft(scrollLeft > 15);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 15);

    const firstCard = sliderRef.current.firstElementChild as HTMLElement;
    const cardWidth = firstCard ? firstCard.clientWidth + 24 : 320;
    const newIndex = Math.round(scrollLeft / cardWidth);
    setActiveSlide(Math.min(Math.max(newIndex, 0), filteredServices.length - 1));
  };

  const scrollPrev = () => {
    if (!sliderRef.current) return;
    const firstCard = sliderRef.current.firstElementChild as HTMLElement;
    const cardWidth = firstCard ? firstCard.clientWidth + 24 : 320;
    sliderRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
  };

  const scrollNext = () => {
    if (!sliderRef.current) return;
    const firstCard = sliderRef.current.firstElementChild as HTMLElement;
    const cardWidth = firstCard ? firstCard.clientWidth + 24 : 320;
    sliderRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
  };

  const scrollToSlide = (idx: number) => {
    if (!sliderRef.current) return;
    const firstCard = sliderRef.current.firstElementChild as HTMLElement;
    const cardWidth = firstCard ? firstCard.clientWidth + 24 : 320;
    sliderRef.current.scrollTo({ left: idx * cardWidth, behavior: 'smooth' });
    setActiveSlide(idx);
  };

  // Reset scroll position when category changes
  useEffect(() => {
    if (sliderRef.current) {
      sliderRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      setActiveSlide(0);
      setCanScrollLeft(false);
      setCanScrollRight(filteredServices.length > 1);
    }
  }, [selectedCategory, filteredServices.length]);

  // Gentle autoplay: auto-scroll to next slide every 5 seconds if not paused
  useEffect(() => {
    if (isPaused || filteredServices.length <= 1) return;
    const timer = setInterval(() => {
      if (!sliderRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      const isAtEnd = scrollLeft >= scrollWidth - clientWidth - 20;
      if (isAtEnd) {
        sliderRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        scrollNext();
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, filteredServices.length]);

  const toBnDigit = (num: number) => {
    const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().replace(/\d/g, d => bnDigits[parseInt(d)]);
  };

  return (
    <section id="services" className="py-14 sm:py-20 bg-neutral-900 text-white relative overflow-hidden border-b border-neutral-800">
      {/* Background Subtle Accents */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none"></div>
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#c8102e]/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-neutral-800">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c8102e]/20 border border-[#c8102e]/40 text-[#ff4d6d] text-xs font-bold uppercase tracking-wider mb-3">
              <Scale className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'ফাউন্ডেশনের সেবাসমূহ ও কার্যক্রম' : 'Foundation Services & Field Interventions'}</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight font-editorial text-white leading-tight">
              {language === 'bn' 
                ? 'মানবাধিকার সুরক্ষা ও ন্যায়বিচারে আমাদের সেবাসমূহ' 
                : 'Our Legal Defense & Human Rights Services'}
            </h2>
            
            <p className="mt-2 text-sm sm:text-base text-neutral-300 leading-relaxed">
              {language === 'bn'
                ? 'অসহায়, সুবিধাবঞ্চিত ও নির্যাতিত নাগরিকদের জন্য দেশব্যাপী ৬৪ জেলায় সম্পূর্ণ বিনামূল্যে আইনি পরামর্শ, পারিবারিক সালিশ এবং মানবাধিকার সুরক্ষা সেবা।'
                : 'Providing dedicated pro-bono legal counsel, dispute mediation (ADR), victim defense, and grassroots rights protection across all 64 districts.'}
            </p>
          </div>

          {/* Quick Helpline CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenLegalAid}
              className="flex items-center gap-2 bg-[#c8102e] hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Gavel className="w-4 h-4" />
              <span>{language === 'bn' ? 'আইনি সহায়তা আবেদন' : 'Request Legal Aid'}</span>
            </button>

            <a
              href="tel:+8801676677389"
              className="flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-amber-300 border border-neutral-700 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors"
            >
              <PhoneCall className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>+৮৮০ ১৬৭৬-৬৭৭৩৮৯</span>
            </a>
          </div>
        </div>

        {/* Category Tabs & Slider Controls Header */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-amber-400 text-neutral-950 shadow-md scale-100'
                    : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-800 hover:text-white border border-neutral-700/60'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Slider Controls: Counter, Mobile Swipe Hint, and Prev/Next Navigation */}
          <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-auto w-full sm:w-auto pt-2 sm:pt-0 border-t border-neutral-800 sm:border-0">
            {/* Mobile Swipe Hint */}
            <div className="flex sm:hidden items-center gap-1.5 text-[11px] text-amber-300/80 bg-neutral-800/90 px-2.5 py-1 rounded-full border border-neutral-700/60">
              <MoveHorizontal className="w-3.5 h-3.5 animate-pulse" />
              <span>{language === 'bn' ? 'সোয়াইপ করুন' : 'Swipe card'}</span>
            </div>

            {/* Slide Counter */}
            <div className="text-xs font-mono text-neutral-400 bg-neutral-950/80 px-3 py-1.5 rounded-lg border border-neutral-800 font-semibold">
              <span className="text-amber-400 font-bold">
                {language === 'bn' ? toBnDigit(activeSlide + 1) : String(activeSlide + 1).padStart(2, '0')}
              </span>
              <span className="text-neutral-600 mx-1">/</span>
              <span>
                {language === 'bn' ? toBnDigit(filteredServices.length) : String(filteredServices.length).padStart(2, '0')}
              </span>
            </div>

            {/* Arrow Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={scrollPrev}
                disabled={!canScrollLeft}
                aria-label="Previous service"
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  canScrollLeft
                    ? 'bg-neutral-800 hover:bg-[#c8102e] hover:border-[#c8102e] text-white border-neutral-700 active:scale-95'
                    : 'bg-neutral-900/50 text-neutral-600 border-neutral-800 cursor-not-allowed opacity-50'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                onClick={scrollNext}
                disabled={!canScrollRight}
                aria-label="Next service"
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  canScrollRight
                    ? 'bg-neutral-800 hover:bg-[#c8102e] hover:border-[#c8102e] text-white border-neutral-700 active:scale-95'
                    : 'bg-neutral-900/50 text-neutral-600 border-neutral-800 cursor-not-allowed opacity-50'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Services Responsive Slider Carousel (1 card on mobile, 2 on tablet, 3 on desktop) */}
        <div 
          ref={sliderRef}
          onScroll={handleScroll}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          className="mt-6 flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-none py-3 px-1"
        >
          {filteredServices.map((service, idx) => (
            <div
              key={service.id}
              className="w-full min-w-full sm:w-[calc(50%-12px)] sm:min-w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] lg:min-w-[calc(33.333%-16px)] snap-start shrink-0 group bg-neutral-950/80 border border-neutral-800 rounded-2xl overflow-hidden hover:border-amber-400/50 transition-all duration-300 flex flex-col justify-between hover:shadow-2xl hover:shadow-black/70"
            >
              {/* Image Container with Badge */}
              <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-neutral-800">
                <img
                  src={service.image}
                  alt={service.title[language]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent"></div>
                
                <span className="absolute top-3 left-3 bg-[#c8102e] text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-md backdrop-blur-xs border border-white/20">
                  {service.badge[language]}
                </span>

                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-amber-300 transition-colors leading-snug">
                    {service.title[language]}
                  </h3>
                </div>
              </div>

              {/* Service Details & Features */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-neutral-300 line-clamp-3 leading-relaxed mb-4">
                    {service.shortDescription[language]}
                  </p>

                  <div className="space-y-2 mb-4 bg-neutral-900/80 p-3.5 rounded-xl border border-neutral-800/80">
                    <div className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{language === 'bn' ? 'প্রধান আইনি সুবিধাসমূহ' : 'Key Legal Features'}</span>
                    </div>
                    {service.features[language].slice(0, 3).map((feat, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-neutral-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-[11px] text-neutral-400 flex items-center gap-1.5 mb-4">
                    <span className="font-semibold text-neutral-300">{language === 'bn' ? 'সেবাগ্রহীতা:' : 'Beneficiaries:'}</span>
                    <span className="text-amber-200/90">{service.targetBeneficiaries[language]}</span>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setActiveServiceModal(service)}
                    className="text-xs font-semibold text-neutral-300 hover:text-white flex items-center gap-1 transition-colors cursor-pointer py-1"
                  >
                    <span>{language === 'bn' ? 'বিস্তারিত জানুন' : 'View Details'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={onOpenLegalAid}
                    className="bg-amber-400 hover:bg-amber-500 text-neutral-950 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  >
                    <Gavel className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'আবেদন করুন' : 'Apply'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Slider Pagination Indicator Dots */}
        {filteredServices.length > 1 && (
          <div className="mt-5 flex items-center justify-center gap-2">
            {filteredServices.map((_, i) => (
              <button
                key={i}
                onClick={() => scrollToSlide(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  activeSlide === i
                    ? 'w-7 sm:w-8 h-2 bg-amber-400 shadow-md shadow-amber-400/40'
                    : 'w-2 h-2 bg-neutral-700 hover:bg-neutral-500'
                }`}
              />
            ))}
          </div>
        )}

        {/* Section 2: Real Field Events & Programs Gallery */}
        <div className="mt-16 pt-12 border-t border-neutral-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Calendar className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'মাঠপর্যায়ের ইভেন্ট ও সম্মেলন চিত্রশালা' : 'Field Events & Activity Gallery'}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white font-editorial">
                {language === 'bn' 
                  ? 'সাম্প্রতিক মানবাধিকার সম্মেলন, সালিশ ও লিগ্যাল এইড ক্যাম্প' 
                  : 'Recent Human Rights Summits, Mediation Camps & Outreach'}
              </h3>
            </div>
            
            <span className="text-xs text-neutral-400">
              {language === 'bn' ? 'সারাদেশে পরিচালিত কার্যক্রমের আলোকচিত্র' : 'Photographic archive of national legal aid missions'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {foundationEvents.map((event) => (
              <div
                key={event.id}
                onClick={() => setActiveEventModal(event)}
                className="group bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden hover:border-amber-400/60 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="relative h-44 overflow-hidden bg-neutral-800">
                  <img
                    src={event.image}
                    alt={event.title[language]}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent"></div>
                  <span className="absolute top-2.5 right-2.5 bg-neutral-900/90 text-amber-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-neutral-700">
                    {event.date}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-400 mb-1.5">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="line-clamp-1">{event.location[language]}</span>
                    </div>

                    <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug">
                      {event.title[language]}
                    </h4>

                    <p className="mt-2 text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                      {event.summary[language]}
                    </p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400">
                    <span>
                      {language === 'bn' ? `উপস্থিতি: ${event.attendeesCount}+ জন` : `Attendees: ${event.attendeesCount}+`}
                    </span>
                    <span className="text-amber-400 group-hover:translate-x-0.5 transition-transform">
                      →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Detail Modal for Service */}
      {activeServiceModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl text-white animate-in fade-in zoom-in-95 duration-150">
            <div className="relative h-60 w-full">
              <img
                src={activeServiceModal.image}
                alt={activeServiceModal.title[language]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/40 to-transparent"></div>
              <button
                onClick={() => setActiveServiceModal(null)}
                className="absolute top-3 right-3 bg-neutral-900/80 hover:bg-black text-white p-2 rounded-full border border-neutral-700 transition-colors cursor-pointer"
              >
                ✕
              </button>
              <span className="absolute bottom-4 left-6 bg-[#c8102e] text-white text-xs font-bold px-3 py-1 rounded-md">
                {activeServiceModal.badge[language]}
              </span>
            </div>

            <div className="p-6">
              <h3 className="text-xl font-bold text-white mb-2 font-editorial">
                {activeServiceModal.title[language]}
              </h3>

              <p className="text-sm text-neutral-300 leading-relaxed mb-4">
                {activeServiceModal.fullDescription[language]}
              </p>

              <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 mb-6">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>{language === 'bn' ? 'সেবার পূর্ণাঙ্গ সুবিধাসমূহ' : 'Comprehensive Service Scope'}</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeServiceModal.features[language].map((feat, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-neutral-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 flex-wrap pt-4 border-t border-neutral-800">
                <a
                  href={`tel:${activeServiceModal.hotline}`}
                  className="flex items-center gap-2 text-amber-300 font-mono text-xs sm:text-sm font-bold hover:underline"
                >
                  <PhoneCall className="w-4 h-4 text-amber-400" />
                  <span>{activeServiceModal.hotline}</span>
                </a>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveServiceModal(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
                  >
                    {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
                  </button>
                  <button
                    onClick={() => {
                      setActiveServiceModal(null);
                      onOpenLegalAid();
                    }}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-[#c8102e] hover:bg-red-700 text-white flex items-center gap-2 cursor-pointer shadow-lg"
                  >
                    <Gavel className="w-4 h-4" />
                    <span>{language === 'bn' ? 'ফ্রি আইনি আবেদন' : 'Apply For Legal Aid'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal for Event */}
      {activeEventModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl text-white animate-in fade-in zoom-in-95 duration-150">
            <div className="relative h-56 w-full">
              <img
                src={activeEventModal.image}
                alt={activeEventModal.title[language]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/30 to-transparent"></div>
              <button
                onClick={() => setActiveEventModal(null)}
                className="absolute top-3 right-3 bg-neutral-900/80 hover:bg-black text-white p-2 rounded-full border border-neutral-700 transition-colors cursor-pointer"
              >
                ✕
              </button>
              <div className="absolute bottom-3 left-4 flex items-center gap-2">
                <span className="bg-amber-400 text-neutral-950 text-xs font-bold px-2.5 py-0.5 rounded">
                  {activeEventModal.category}
                </span>
                <span className="bg-neutral-900/80 text-white text-xs font-mono px-2 py-0.5 rounded border border-neutral-700">
                  {activeEventModal.date}
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs text-amber-300 mb-2">
                <MapPin className="w-3.5 h-3.5" />
                <span>{activeEventModal.location[language]}</span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-white mb-3 font-editorial">
                {activeEventModal.title[language]}
              </h3>

              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed mb-6">
                {activeEventModal.summary[language]}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
                <span className="text-xs text-neutral-400">
                  {language === 'bn' ? `অংশগ্রহণকারী: ${activeEventModal.attendeesCount}+ প্রতিনিধি` : `Participants: ${activeEventModal.attendeesCount}+ representatives`}
                </span>
                <button
                  onClick={() => setActiveEventModal(null)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
