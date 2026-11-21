import React, { useEffect, useRef } from 'react';
import { Shield, Scale, ArrowRight, PhoneCall, Sparkles, FileText, CheckCircle2, ChevronRight } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';

interface AnimatedHeroSectionProps {
  language: Language;
  onOpenLegalAid: () => void;
  onOpenViolationReport: () => void;
  onOpenAbout: () => void;
}

export const AnimatedHeroSection: React.FC<AnimatedHeroSectionProps> = ({
  language,
  onOpenLegalAid,
  onOpenViolationReport,
  onOpenAbout,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const t = translations[language];

  // Interactive wave and node particles animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 540);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    // Nodes for constellation effect
    const nodeCount = 28;
    const nodes = Array.from({ length: nodeCount }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * (height * 0.75),
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2.5 + 1.5,
      pulse: Math.random() * Math.PI * 2,
    }));

    let step = 0;

    const render = () => {
      step += 0.02;
      ctx.clearRect(0, 0, width, height);

      // 1. Draw glowing neon energy waves at the bottom (Cyan & Emerald)
      const drawWave = (
        yOffset: number,
        amplitude: number,
        frequency: number,
        speed: number,
        strokeColor: string,
        fillGradient: CanvasGradient | null,
        lineWidth: number
      ) => {
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 6) {
          const y =
            height -
            yOffset +
            Math.sin(x * frequency + step * speed) * amplitude +
            Math.cos(x * frequency * 0.5 + step * (speed * 0.7)) * (amplitude * 0.4);
          if (x === 0) {
            ctx.lineTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.lineTo(width, height);
        ctx.closePath();

        if (fillGradient) {
          ctx.fillStyle = fillGradient;
          ctx.fill();
        }

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lineWidth;
        ctx.shadowColor = strokeColor;
        ctx.shadowBlur = 15;
        ctx.stroke();
        ctx.shadowBlur = 0;
      };

      // Gradient 1: Deep Cyan wave
      const grad1 = ctx.createLinearGradient(0, height - 160, 0, height);
      grad1.addColorStop(0, 'rgba(6, 182, 212, 0.08)');
      grad1.addColorStop(1, 'rgba(2, 6, 23, 0.6)');
      drawWave(70, 24, 0.005, 1.2, 'rgba(6, 182, 212, 0.7)', grad1, 2.5);

      // Gradient 2: Emerald / Teal wave
      const grad2 = ctx.createLinearGradient(0, height - 120, 0, height);
      grad2.addColorStop(0, 'rgba(16, 185, 129, 0.12)');
      grad2.addColorStop(1, 'rgba(2, 6, 23, 0.8)');
      drawWave(45, 20, 0.007, -0.9, 'rgba(16, 185, 129, 0.85)', grad2, 3);

      // Gradient 3: Bright Neon Cyan crest
      drawWave(25, 14, 0.009, 1.5, 'rgba(56, 189, 248, 0.9)', null, 2);

      // 2. Constellation Lines and Glowing Nodes
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        node.x += node.vx;
        node.y += node.vy;
        node.pulse += 0.03;

        // Bounce from bounds
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height * 0.75) node.vy *= -1;

        // Connect nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const other = nodes[j];
          const dist = Math.hypot(node.x - other.x, node.y - other.y);
          if (dist < 110) {
            const alpha = (1 - dist / 110) * 0.25;
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
          }
        }

        // Draw node
        const glow = (Math.sin(node.pulse) + 1) * 0.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + glow * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.9)';
        ctx.shadowColor = 'rgba(56, 189, 248, 0.9)';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <section className="relative w-full bg-[#020817] text-white overflow-hidden border-b border-neutral-800">
      {/* 1. ANIMATED CANVAS BACKGROUND (CYAN/EMERALD WAVES & NODES) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Subtle radial glow in background */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* 2. MAIN HERO BANNER (Scale of Justice + Glowing Typography) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* LEFT: Official BLHRSF Insignia with Glowing Holographic Ambient Aura */}
          <div className="lg:col-span-6 flex justify-center items-center order-2 lg:order-1">
            <div className="relative w-full max-w-[460px] aspect-[4/3] sm:aspect-square flex items-center justify-center p-2">
              
              {/* Glowing multi-layered cosmic aura */}
              <div className="absolute inset-4 sm:inset-8 rounded-full bg-gradient-to-tr from-cyan-500/25 via-blue-600/20 to-emerald-500/20 blur-3xl animate-pulse" />
              <div className="absolute w-[85%] h-[85%] rounded-full border border-cyan-500/20 animate-[spin_40s_linear_infinite] pointer-events-none" />
              <div className="absolute w-[95%] h-[95%] rounded-full border border-dashed border-blue-400/15 animate-[spin_60s_linear_infinite_reverse] pointer-events-none" />

              {/* Official BLHRSF Logo Container */}
              <div className="relative z-10 w-full h-full flex items-center justify-center">
                <img
                  src="/assets/aistudio/logo_2df543a2.png"
                  alt="BLHRSF Official Insignia & Logo"
                  referrerPolicy="no-referrer"
                  className="w-full max-w-[280px] sm:max-w-[350px] md:max-w-[390px] h-auto object-contain filter drop-shadow-[0_0_40px_rgba(6,182,212,0.65)] hover:scale-105 transition-transform duration-700 select-none rounded-full"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = '1';
                      img.src = '/logo.png';
                    }
                  }}
                />

                {/* Floating Interactive Badge (Bottom Left) */}
                <div className="absolute bottom-1 sm:bottom-4 left-1 sm:left-4 bg-slate-900/90 backdrop-blur-md border border-cyan-500/40 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl flex items-center gap-2.5 shadow-xl shadow-cyan-950/60">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                  <div className="text-[11px] sm:text-xs font-semibold text-cyan-200">
                    {language === 'bn' ? 'সারাদেশে সার্বক্ষণিক আইনি সুরক্ষা' : '24/7 National Legal Protection'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: High-Impact Typography & Glowing Action Controls */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left order-1 lg:order-2">
            
            {/* Top Sub-tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-semibold shadow-inner">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>
                {language === 'bn' 
                  ? 'বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন' 
                  : 'Bangladesh Legal Aid & Human Rights Services Foundation'}
              </span>
            </div>

            {/* Main Headline (Bangla) as in User's Screenshot */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-black text-white font-editorial tracking-tight leading-tight">
              {language === 'bn' ? (
                <>
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-sky-200">
                    বিচার ও অধিকারের সূতিকাগার
                  </span>
                  <span className="block text-2xl sm:text-3xl md:text-4xl font-sans-ui font-extrabold text-cyan-400 mt-2">
                    BLHRSF: Your Shield of Justice
                  </span>
                </>
              ) : (
                <>
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-sky-200">
                    Cradle of Justice & Human Rights
                  </span>
                  <span className="block text-2xl sm:text-3xl md:text-4xl font-sans-ui font-extrabold text-cyan-400 mt-2">
                    BLHRSF: Your Shield of Justice
                  </span>
                </>
              )}
            </h1>

            {/* Subtitle text as in Screenshot */}
            <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto lg:mx-0 font-medium leading-relaxed">
              {language === 'bn'
                ? 'বিনামূল্যে আইনি সহায়তা এবং মানবাধিকার রক্ষা'
                : 'Free Legal Aid & Human Rights Protection Across Bangladesh'}
            </p>

            {/* Glowing CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              
              {/* 1. Primary Glowing Button: আইনি সহায়তা ফর্ম (as in user screenshot) */}
              <button
                id="hero-legal-aid-form-btn"
                onClick={onOpenLegalAid}
                className="group relative inline-flex items-center gap-2.5 px-6 sm:px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 text-white font-bold text-base shadow-[0_0_25px_rgba(6,182,212,0.6)] hover:shadow-[0_0_35px_rgba(6,182,212,0.9)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 border border-cyan-300/50 cursor-pointer overflow-hidden"
              >
                <span className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out" />
                <Scale className="w-5 h-5 text-cyan-100 flex-shrink-0" />
                <span>
                  {language === 'bn' ? 'আইনি সহায়তা ফর্ম' : 'Legal Aid Application Form'}
                </span>
                <ChevronRight className="w-4 h-4 text-cyan-100 group-hover:translate-x-1 transition-transform" />
              </button>

              {/* 2. Secondary Report Violation button */}
              <button
                id="hero-report-btn"
                onClick={onOpenViolationReport}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-semibold text-sm border border-slate-700/80 hover:border-cyan-500/50 transition-all cursor-pointer"
              >
                <Shield className="w-4 h-4 text-rose-400" />
                <span>
                  {language === 'bn' ? 'মানবাধিকার অভিযোগ' : 'Report Human Rights Violation'}
                </span>
              </button>
            </div>

            {/* Quick stats counter pill */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800/80 text-left">
              <div className="bg-slate-900/40 p-2.5 rounded-lg border border-slate-800">
                <div className="text-base sm:text-lg font-black text-cyan-400 font-mono">১৪,৮৫০+</div>
                <div className="text-[11px] text-slate-400">{language === 'bn' ? 'নিষ্পত্তিকৃত মামলা' : 'Resolved Cases'}</div>
              </div>
              <div className="bg-slate-900/40 p-2.5 rounded-lg border border-slate-800">
                <div className="text-base sm:text-lg font-black text-emerald-400 font-mono">৬৪টি</div>
                <div className="text-[11px] text-slate-400">{language === 'bn' ? 'জেলা নেটওয়ার্ক' : 'Districts Covered'}</div>
              </div>
              <div className="bg-slate-900/40 p-2.5 rounded-lg border border-slate-800">
                <div className="text-base sm:text-lg font-black text-amber-400 font-mono">৫২০+</div>
                <div className="text-[11px] text-slate-400">{language === 'bn' ? 'প্যানেল আইনজীবী' : 'Panel Advocates'}</div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* 3. "আমাদের পরিচিতি" (ABOUT US) SECTION AS IN USER'S SCREENSHOT */}
      <div className="relative z-10 w-full bg-[#f8fafc] text-neutral-900 py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-neutral-200">
        
        {/* Subtle dot pattern background */}
        <div 
          className="absolute inset-0 opacity-40 pointer-events-none bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:20px_20px]"
        />

        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          {/* Section Heading */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 border border-red-200 text-[#c8102e] text-xs font-bold uppercase tracking-wider mb-1">
            <Shield className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'ফাউন্ডেশন পরিচিতি' : 'About BLHRSF'}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-neutral-900 font-editorial tracking-tight">
            {language === 'bn' ? 'আমাদের পরিচিতি' : 'About Our Foundation'}
          </h2>

          {/* Description Text matching Screenshot */}
          <p className="text-base sm:text-lg text-neutral-700 leading-relaxed font-sans-ui text-justify sm:text-center">
            {language === 'bn'
              ? 'বাংলাদেশ লিগ্যাল এন্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন (BLHRSF) সমাজের অবহেলিত ও বিচারবঞ্চিত মানুষদের পাশে দাঁড়িয়ে বিনামূল্যে আইনি সহায়তা ও মানবাধিকার নিশ্চিত করতে প্রতিশ্রুতিবদ্ধ। অভিজ্ঞ সুপ্রিম কোর্ট ও জেলা আইনজীবী, মানবাধিকার অনুসন্ধানকারী দল এবং সমাজকর্মীদের সমন্বয়ে আমরা দেশজুড়ে একটি ন্যায়ভিত্তিক আইনি সহায়তা ব্যবস্থা গড়ে তুলেছি।'
              : 'Bangladesh Legal Aid and Human Rights Services Foundation (BLHRSF) is dedicated to standing beside underprivileged and justice-deprived citizens, ensuring constitutional rights and accessible pro-bono legal counsel across all 64 districts.'}
          </p>

          {/* "আরও জানুন" Button matching Screenshot */}
          <div className="pt-2">
            <button
              id="hero-about-learn-more-btn"
              onClick={onOpenAbout}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm shadow-sm hover:shadow transition-all cursor-pointer"
            >
              <span>{language === 'bn' ? 'আরও জানুন' : 'Learn More'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Key Feature Badges */}
          <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="bg-white p-3.5 rounded-xl border border-neutral-200/80 shadow-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span className="text-xs font-bold text-neutral-800">
                {language === 'bn' ? 'বিনামূল্যে আইনি পরামর্শ' : 'Free Legal Counsel'}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-neutral-200/80 shadow-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span className="text-xs font-bold text-neutral-800">
                {language === 'bn' ? 'পারিবারিক সালিশ (ADR)' : 'Alternative Dispute ADR'}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-neutral-200/80 shadow-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span className="text-xs font-bold text-neutral-800">
                {language === 'bn' ? 'নারী ও শিশু সেল' : 'Women & Child Defense'}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-neutral-200/80 shadow-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span className="text-xs font-bold text-neutral-800">
                {language === 'bn' ? '২৪/৭ মানবাধিকার হটলাইন' : '24/7 Crisis Hotline'}
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
