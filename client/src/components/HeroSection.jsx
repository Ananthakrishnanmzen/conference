import { Calendar, MapPin, Copy, ArrowRight, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import ConferenceEmblem from './ConferenceEmblem';
import { conferenceConfig } from '../config/conferenceConfig';

export default function HeroSection() {
  const copyDeepLink = (hash, label) => {
    const url = `${window.location.origin}/${hash}`;
    navigator.clipboard?.writeText(url);
    toast.success(`${label} poster link copied!`);
  };

  return (
    <section
      id="home"
      className="relative bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 25%, #DFB65B 1px, transparent 1px), radial-gradient(circle at 80% 75%, #DFB65B 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/15 border border-gold-400/40 text-gold-400 text-xs font-semibold tracking-wider uppercase">
              <span>{conferenceConfig.edition}</span>
              <span>•</span>
              <span>{conferenceConfig.acronym}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-white">
              {conferenceConfig.fullTitle}
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              {conferenceConfig.tagline}
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2 max-w-2xl">
              <div className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-lg p-3.5">
                <Calendar className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase tracking-wider text-gold-400 font-semibold">
                    Conference Dates
                  </div>
                  <div className="text-sm font-medium text-white">
                    {conferenceConfig.datesLabel}
                  </div>
                  <div className="text-xs text-slate-300">{conferenceConfig.modeLabel}</div>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-lg p-3.5">
                <MapPin className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase tracking-wider text-gold-400 font-semibold">
                    Hosted By
                  </div>
                  <div className="text-sm font-medium text-white">
                    {conferenceConfig.venue.college}
                  </div>
                  <div className="text-xs text-slate-300">
                    {conferenceConfig.venue.addressLine1}, Kerala
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm shadow-lg transition-colors"
              >
                Register & Submit Abstract
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#payment"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-gold-400/50 hover:bg-white/10 text-white font-medium text-sm transition-colors"
              >
                <QrCode className="w-4 h-4 text-gold-400" />
                UPI Payment Info
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300">
              <span className="font-medium text-slate-400">Poster Quick Links:</span>
              <button
                type="button"
                onClick={() => copyDeepLink('#submit', 'Submission')}
                className="inline-flex items-center gap-1.5 text-gold-400 hover:text-gold-300 underline underline-offset-4"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy #submit Link
              </button>
              <button
                type="button"
                onClick={() => copyDeepLink('#payment', 'Payment')}
                className="inline-flex items-center gap-1.5 text-gold-400 hover:text-gold-300 underline underline-offset-4"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy #payment Link
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center justify-center">
            <div className="bg-white/5 border border-gold-500/30 rounded-2xl p-6 sm:p-8 text-center backdrop-blur-sm max-w-sm w-full">
              <div className="relative flex items-center justify-center w-52 h-52 mx-auto mb-4">
                {/* Rotating Earth Wireframe Sphere Backdrop */}
                <div className="absolute w-44 h-44 rounded-full overflow-hidden border border-cyan-400/25 opacity-45">
                  <svg
                    viewBox="0 0 400 200"
                    className="w-[200%] h-full animate-globe-rotate"
                    fill="none"
                  >
                    {[0, 40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => (
                      <ellipse
                        key={x}
                        cx={x}
                        cy="100"
                        rx="28"
                        ry="98"
                        stroke="#38BDF8"
                        strokeWidth="1"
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
                        strokeWidth="0.9"
                        strokeOpacity="0.35"
                      />
                    ))}
                  </svg>
                </div>

                {/* Outer Gold Orbital Ring (Clockwise) */}
                <svg
                  viewBox="0 0 240 240"
                  className="absolute inset-0 w-full h-full animate-orbit-slow"
                  fill="none"
                >
                  <circle
                    cx="120"
                    cy="120"
                    r="112"
                    stroke="#C89B3C"
                    strokeWidth="1.4"
                    strokeDasharray="6 8"
                    strokeOpacity="0.7"
                  />
                  <circle cx="120" cy="8" r="3.5" fill="#DFB65B" />
                  <circle cx="120" cy="232" r="3" fill="#38BDF8" />
                </svg>

                {/* Inner Cyan Orbital Ring (Counter-Clockwise) */}
                <svg
                  viewBox="0 0 240 240"
                  className="absolute inset-2 w-[calc(100%-1rem)] h-[calc(100%-1rem)] animate-orbit-reverse"
                  fill="none"
                >
                  <circle
                    cx="120"
                    cy="120"
                    r="102"
                    stroke="#38BDF8"
                    strokeWidth="1.3"
                    strokeDasharray="18 12 4 12"
                    strokeOpacity="0.75"
                  />
                  <circle cx="222" cy="120" r="3.5" fill="#38BDF8" />
                  <circle cx="18" cy="120" r="3" fill="#DFB65B" />
                </svg>

                <img
                  src="/icacet-logo.png"
                  alt="ICACET 2027 Official Logo"
                  className="relative z-10 w-36 h-36 object-contain drop-shadow-[0_0_18px_rgba(56,189,248,0.4)]"
                />
              </div>

              <div className="font-serif text-2xl font-bold text-white">
                {conferenceConfig.acronym}
              </div>
              <p className="text-xs text-gold-400 font-semibold uppercase tracking-widest mt-1">
                {conferenceConfig.venue.department}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
