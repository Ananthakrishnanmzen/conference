import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { conferenceConfig } from '../config/conferenceConfig';

let introPlayedThisLoad = false;

export default function IntroSplash() {
  const [visible, setVisible] = useState(() => !introPlayedThisLoad);
  const [fadingOut, setFadingOut] = useState(false);

  const dismissIntro = () => {
    if (fadingOut) return;
    setFadingOut(true);
    introPlayedThisLoad = true;
    setTimeout(() => {
      setVisible(false);
    }, 650);
  };

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      dismissIntro();
    }, 3200);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 text-white flex flex-col items-center justify-center overflow-hidden transition-opacity duration-700 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(56, 189, 248, 0.14) 0%, rgba(200, 155, 60, 0.08) 32%, transparent 68%)',
        }}
      />

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={dismissIntro}
        className="absolute top-5 right-5 sm:top-7 sm:right-8 z-20 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-gold-400/40 bg-white/5 hover:bg-white/15 text-xs font-semibold text-gold-400 transition-colors"
      >
        Skip Intro
        <ArrowRight className="w-3.5 h-3.5" />
      </button>

      {/* Center Rotating Earth & Orbital Rings + ICACET Logo */}
      <div className="relative flex items-center justify-center w-72 h-72 sm:w-80 sm:h-80">
        {/* Rotating Earth Wireframe Sphere Backdrop */}
        <div className="absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full overflow-hidden border border-cyan-400/25 opacity-45">
          <svg
            viewBox="0 0 400 200"
            className="w-[200%] h-full animate-globe-rotate"
            fill="none"
          >
            {/* Longitude & Latitude Grid simulating rotating Earth */}
            {[0, 40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => (
              <ellipse
                key={x}
                cx={x}
                cy="100"
                rx="28"
                ry="98"
                stroke="#38BDF8"
                strokeWidth="0.9"
                strokeOpacity="0.45"
              />
            ))}
            {[35, 65, 100, 135, 165].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="400"
                y2={y}
                stroke="#38BDF8"
                strokeWidth="0.8"
                strokeOpacity="0.35"
              />
            ))}
          </svg>
        </div>

        {/* Outer Gold Dashed Orbital Ring (Clockwise) */}
        <svg
          viewBox="0 0 320 320"
          className="absolute inset-0 w-full h-full animate-orbit-slow"
          fill="none"
        >
          <circle
            cx="160"
            cy="160"
            r="148"
            stroke="#C89B3C"
            strokeWidth="1.5"
            strokeDasharray="8 10"
            strokeOpacity="0.7"
          />
          <circle cx="160" cy="12" r="4.5" fill="#DFB65B" />
          <circle cx="160" cy="308" r="3.5" fill="#38BDF8" />
        </svg>

        {/* Inner Cyan Orbital Ring (Counter-Clockwise) */}
        <svg
          viewBox="0 0 320 320"
          className="absolute inset-3 w-[calc(100%-1.5rem)] h-[calc(100%-1.5rem)] animate-orbit-reverse"
          fill="none"
        >
          <circle
            cx="160"
            cy="160"
            r="134"
            stroke="#38BDF8"
            strokeWidth="1.5"
            strokeDasharray="24 14 4 14"
            strokeOpacity="0.75"
          />
          <circle cx="294" cy="160" r="4.5" fill="#38BDF8" />
          <circle cx="26" cy="160" r="3.5" fill="#DFB65B" />
        </svg>

        {/* ICACET 2027 Logo Reveal */}
        <div className="relative z-10 animate-logo-reveal">
          <img
            src="/icacet-logo.png"
            alt="ICACET 2027"
            className="w-44 h-44 sm:w-52 sm:h-52 object-contain drop-shadow-[0_0_25px_rgba(56,189,248,0.45)]"
          />
        </div>
      </div>

      {/* Conference Title & Institution */}
      <div className="relative z-10 text-center px-6 mt-5 space-y-2 max-w-xl animate-logo-reveal">
        <div className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.25em] text-gold-400">
          {conferenceConfig.edition} • {conferenceConfig.datesLabel}
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-wide">
          {conferenceConfig.acronym}
        </h2>
        <p className="text-xs sm:text-sm text-slate-300">
          {conferenceConfig.venue.college}
        </p>
      </div>

      {/* Bottom Progress Bar */}
      <div className="relative z-10 w-48 sm:w-64 h-1 bg-white/10 rounded-full overflow-hidden mt-7">
        <div className="h-full bg-gradient-to-r from-cyan-400 via-gold-400 to-gold-500 animate-intro-progress" />
      </div>
    </div>
  );
}
