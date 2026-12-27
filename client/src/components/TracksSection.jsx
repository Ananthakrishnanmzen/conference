import { conferenceConfig } from '../config/conferenceConfig';

export default function TracksSection() {
  return (
    <section id="tracks" className="py-16 md:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <h2 className="font-serif text-3xl font-bold text-navy-900">
            Call for Papers
          </h2>
          <div className="w-14 h-1 bg-gold-500 mt-3 mb-4" />
          <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
            The conference invites full length original research contributions not
            submitted to any other journal / conferences. We invite technical papers on the
            following domains, but not limited to:
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {conferenceConfig.tracks.map((track) => (
            <div
              key={track.id}
              className="bg-white rounded-lg border border-slate-200 p-6"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-gold-600 mb-1">
                {track.code}
              </div>
              <h3 className="font-serif text-lg font-bold text-navy-900 mb-3 pb-2 border-b border-slate-100">
                {track.title}
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside">
                {track.subtopics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
