import { CalendarClock } from 'lucide-react';
import { conferenceConfig } from '../config/conferenceConfig';

export default function DatesSection() {
  return (
    <section id="dates" className="py-16 md:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
            Schedule &amp; Deadlines
          </span>
          <h2 className="font-serif text-3xl font-bold text-navy-900 mt-2">
            Important Conference Dates
          </h2>
          <p className="text-slate-600 mt-3 text-sm sm:text-base">
            Mark your calendar for abstract submission, review notifications, and camera-ready
            deadlines.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {conferenceConfig.importantDates.map((item, idx) => (
            <div
              key={item.milestone}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-navy-800 bg-gold-100 px-2.5 py-1 rounded-md">
                    Milestone 0{idx + 1}
                  </span>
                  <CalendarClock className="w-4 h-4 text-gold-600" />
                </div>
                <h3 className="font-semibold text-navy-900 text-base">{item.milestone}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.note}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 font-serif font-bold text-navy-900 text-lg">
                {item.date}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
