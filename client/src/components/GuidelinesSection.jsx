import { conferenceConfig } from '../config/conferenceConfig';

export default function GuidelinesSection() {
  return (
    <section id="guidelines" className="py-16 md:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <h2 className="font-serif text-3xl font-bold text-navy-900">
            Submission Guidelines
          </h2>
          <div className="w-14 h-1 bg-gold-500 mt-3" />
        </div>

        <div className="bg-slate-50 rounded-lg border border-slate-200 p-6 sm:p-8">
          <ol className="space-y-3.5 list-decimal list-inside text-sm sm:text-base text-slate-700 leading-relaxed">
            {conferenceConfig.submissionGuidelines.map((rule) => (
              <li key={rule} className="pl-1">
                {rule}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
