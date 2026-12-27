import { conferenceConfig } from '../config/conferenceConfig';

export default function RegistrationSection() {
  return (
    <section id="registration" className="py-16 md:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-8">
          <h2 className="font-serif text-3xl font-bold text-navy-900">
            Registration Fees
          </h2>
          <div className="w-14 h-1 bg-gold-500 mt-3 mb-4" />
          <p className="text-sm text-slate-600">
            Payment is not required during initial registration. Authors may pay and
            upload their receipt anytime from the Author Dashboard.
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-navy-900 text-white text-xs uppercase tracking-wider">
                <th className="py-3.5 px-5 font-semibold">Category</th>
                <th className="py-3.5 px-5 font-semibold">Fee (INR)</th>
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
