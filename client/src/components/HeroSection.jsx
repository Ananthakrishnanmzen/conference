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
            <div className="bg-white/5 border border-gold-500/30 rounded-2xl p-8 text-center backdrop-blur-sm max-w-sm w-full">
              <ConferenceEmblem className="w-28 h-28 mx-auto mb-4" />
              <div className="font-serif text-2xl font-bold text-white">
                {conferenceConfig.acronym}
              </div>
              <p className="text-xs text-gold-400 font-semibold uppercase tracking-widest mt-1">
                {conferenceConfig.venue.department}
              </p>
              <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                {conferenceConfig.venue.affiliation}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
