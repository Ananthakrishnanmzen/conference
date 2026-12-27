import { FileText, CheckSquare, Award, Copy, AlertCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { conferenceConfig } from '../config/conferenceConfig';

const STAGES = [
  {
    step: 'Stage 01',
    icon: FileText,
    title: 'Abstract Submission',
    desc: 'Register in the portal and upload your structured abstract (.pdf, .doc, or .docx, max 10 MB). Review turnaround is 3–5 business days.',
  },
  {
    step: 'Stage 02',
    icon: CheckSquare,
    title: 'Full Paper Upload',
    desc: 'Once your abstract is Accepted by the committee, Full Paper upload unlocks automatically in your dashboard with a visible deadline.',
  },
  {
    step: 'Stage 03',
    icon: Award,
    title: 'Review & Camera-Ready',
    desc: 'Inspect your plagiarism score and reviewer correction notes, then submit your final Camera-Ready manuscript for proceedings.',
  },
];

export default function GuidelinesSection() {
  const copyLink = (hash, label) => {
    navigator.clipboard?.writeText(`${window.location.origin}/${hash}`);
    toast.success(`${label} link copied for poster/flyer!`);
  };

  return (
    <section id="guidelines" className="py-16 md:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Author Workflow
            </span>
            <h2 className="font-serif text-3xl font-bold text-navy-900 mt-2">
              Submission Guidelines &amp; Review Process
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyLink('#submit', 'Portal (#submit)')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 text-xs font-medium text-navy-900 hover:bg-slate-50"
            >
              <Copy className="w-3.5 h-3.5 text-gold-600" />
              Poster Link: #submit
            </button>
            <button
              type="button"
              onClick={() => copyLink('#payment', 'Payment (#payment)')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 text-xs font-medium text-navy-900 hover:bg-slate-50"
            >
              <Copy className="w-3.5 h-3.5 text-gold-600" />
              Poster Link: #payment
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {STAGES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold-600">
                    {item.step}
                  </span>
                  <div className="w-10 h-10 rounded-lg bg-navy-900 text-gold-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="font-serif text-lg font-bold text-navy-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 mb-8">
          <h3 className="font-serif text-lg font-bold text-navy-900 mb-4">
            Official Submission &amp; Publication Guidelines
          </h3>
          <ul className="grid md:grid-cols-2 gap-3.5">
            {conferenceConfig.submissionGuidelines.map((rule) => (
              <li key={rule} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-navy-900 text-white p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 border-l-4 border-gold-500">
          <AlertCircle className="w-6 h-6 text-gold-400 shrink-0" />
          <div className="text-sm text-slate-200 space-y-1">
            <div className="font-semibold text-white">
              IEEE Paper Format &amp; Plagiarism Screening
            </div>
            <p>
              Manuscripts must be prepared in <strong>PDF format</strong> following the
              prescribed IEEE paper format (up to 10 MB; .doc/.docx also supported in
              portal). Selected high-quality papers will be published in{' '}
              <strong>Scopus indexed journals</strong> (publication charges extra if any).
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
