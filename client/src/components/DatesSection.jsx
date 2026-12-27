import { conferenceConfig } from '../config/conferenceConfig';

export default function DatesSection() {
  return (
    <section id="dates" className="py-16 md:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <h2 className="font-serif text-3xl font-bold text-navy-900">
            Important Dates
          </h2>
          <div className="w-14 h-1 bg-gold-500 mt-3" />
        </div>

        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden max-w-4xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-navy-900 text-white text-xs uppercase tracking-wider">
                <th className="py-3.5 px-6 font-semibold">Event</th>
                <th className="py-3.5 px-6 font-semibold">Dates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm sm:text-base">
              {conferenceConfig.importantDates.map((item) => (
                <tr key={item.milestone} className="hover:bg-slate-50">
                  <td className="py-4 px-6 font-medium text-navy-900">
                    {item.milestone}
                  </td>
                  <td className="py-4 px-6 font-semibold text-navy-800 whitespace-nowrap">
                    {item.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
