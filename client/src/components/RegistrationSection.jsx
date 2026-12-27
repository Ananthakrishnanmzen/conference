import { Info } from 'lucide-react';
import { conferenceConfig } from '../config/conferenceConfig';

export default function RegistrationSection() {
  return (
    <section id="registration" className="py-16 md:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
            Registration Fees
          </span>
          <h2 className="font-serif text-3xl font-bold text-navy-900 mt-2">
            Delegate Categories &amp; Fee Structure
          </h2>
        </div>

        <div className="mb-8 rounded-xl bg-gold-100 border border-gold-500/40 p-5 flex items-start gap-3.5">
          <Info className="w-5 h-5 text-navy-900 shrink-0 mt-0.5" />
          <div className="text-sm text-navy-900">
            <strong>Flexible Payment Policy:</strong> Payment is{' '}
            <strong>not required during initial registration</strong> or abstract
            submission. Authors may register now, submit their abstract, and complete the
            UPI QR payment at any stage from their Author Dashboard.
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-navy-900 text-white text-xs uppercase tracking-wider">
                <th className="py-3.5 px-5 font-semibold">Participant Category</th>
                <th className="py-3.5 px-5 font-semibold">Registration Fee (INR)</th>
                <th className="py-3.5 px-5 font-semibold">Includes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {conferenceConfig.fees.map((row) => (
                <tr key={row.category} className="hover:bg-slate-50">
                  <td className="py-4 px-5 font-semibold text-navy-900">{row.label}</td>
                  <td className="py-4 px-5 font-bold text-navy-900">
                    ₹{row.feeInr.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-5 text-slate-600">{row.includes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
