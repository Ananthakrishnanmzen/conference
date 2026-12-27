import { Cpu, CheckCircle2 } from 'lucide-react';
import { conferenceConfig } from '../config/conferenceConfig';

export default function TracksSection() {
  return (
    <section id="tracks" className="py-16 md:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
            Call for Papers
          </span>
          <h2 className="font-serif text-3xl font-bold text-navy-900 mt-2">
            Conference Tracks &amp; Research Domains
          </h2>
          <p className="text-slate-600 mt-3 text-sm sm:text-base">
            The conference invites full length original research contributions not
            submitted to any other journal / conferences. We invite technical papers on the
            following domains, but not limited to:
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {conferenceConfig.tracks.map((track) => (
            <div
              key={track.id}
              className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:border-gold-500/60 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-900 text-gold-400 text-xs font-semibold">
                  <Cpu className="w-3.5 h-3.5" />
                  {track.code}
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold text-navy-900 mb-4">
                {track.title}
              </h3>
              <ul className="space-y-2">
                {track.subtopics.map((topic) => (
                  <li
                    key={topic}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
