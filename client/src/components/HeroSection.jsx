import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import { conferenceConfig } from '../config/conferenceConfig';

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white overflow-hidden"
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 text-gold-400 text-xs font-semibold tracking-widest uppercase border-b border-gold-500/40 pb-1.5">
              <span>{conferenceConfig.edition}</span>
              <span>•</span>
              <span>{conferenceConfig.acronym}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold leading-tight text-white">
              {conferenceConfig.fullTitle}
            </h1>

            <div className="flex flex-col sm:flex-row sm:items-center gap-5 pt-2 text-sm text-slate-200">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-gold-400 shrink-0" />
                <span>{conferenceConfig.datesLabel}</span>
              </div>
              <span className="hidden sm:inline text-slate-500">|</span>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0" />
                <span>
                  {conferenceConfig.venue.college}, {conferenceConfig.venue.addressLine1}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              <a
                href="#submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm transition-colors"
              >
                Submit Paper
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#guidelines"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-white/25 hover:bg-white/10 text-white font-medium text-sm transition-colors"
              >
                Author Guidelines
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center justify-center">
            <div className="text-center">
              <div className="relative flex items-center justify-center w-56 h-56 mx-auto mb-4">
                <div className="absolute w-48 h-48 rounded-full overflow-hidden border border-cyan-400/25 opacity-45">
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
                  className="relative z-10 w-40 h-40 object-contain drop-shadow-[0_0_18px_rgba(56,189,248,0.4)]"
                />
              </div>

              <div className="font-serif text-xl font-bold text-white">
                {conferenceConfig.acronym}
              </div>
              <p className="text-xs text-gold-400 font-medium uppercase tracking-widest mt-1">
                {conferenceConfig.venue.department}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
