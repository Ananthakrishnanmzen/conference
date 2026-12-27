import { Link } from 'react-router-dom';
import { QrCode, Building2, ArrowRight, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { conferenceConfig } from '../config/conferenceConfig';
import { useAuth } from '../context/AuthContext';

export default function PaymentInfoSection() {
  const { user } = useAuth();

  const copyUpi = () => {
    navigator.clipboard?.writeText(conferenceConfig.payment.upiId);
    toast.success('UPI ID copied to clipboard!');
  };

  return (
    <section id="payment" className="py-16 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Registration Fee Payment
            </span>
            <h2 className="font-serif text-3xl font-bold text-navy-900">
              Scan &amp; Pay via UPI QR Code
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Authors can pay the applicable category fee at any stage after registration.
              Once paid, upload your Transaction / UTR ID and receipt screenshot inside your{' '}
              <strong>Author Dashboard</strong> for committee verification.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
              <div className="flex items-center gap-2 font-semibold text-navy-900">
                <Building2 className="w-4 h-4 text-gold-600" />
                Official Bank &amp; UPI Details
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div>
                  <span className="text-slate-500 block">UPI ID</span>
                  <div className="flex items-center gap-2 font-semibold text-navy-900">
                    <span>{conferenceConfig.payment.upiId}</span>
                    <button
                      type="button"
                      onClick={copyUpi}
                      className="text-gold-600 hover:text-gold-700"
                      title="Copy UPI ID"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 block">Account Name</span>
                  <span className="font-semibold text-navy-900">
                    {conferenceConfig.payment.accountName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Bank &amp; Branch</span>
                  <span className="font-medium text-slate-800">
                    {conferenceConfig.payment.bankName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Account No. / IFSC</span>
                  <span className="font-medium text-slate-800">
                    {conferenceConfig.payment.accountNumber} ({conferenceConfig.payment.ifsc})
                  </span>
                </div>
              </div>
            </div>

            <div>
              {user ? (
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm transition-colors"
                >
                  Open Dashboard to Upload Receipt
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <a
                  href="#submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm transition-colors"
                >
                  Sign In / Register to Upload Receipt
                  <ArrowRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="bg-slate-50 border-2 border-gold-500/40 rounded-2xl p-6 text-center shadow-sm max-w-xs w-full">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900 mb-3">
                <QrCode className="w-4 h-4 text-gold-600" />
                Official ICACET 2027 UPI QR
              </div>
              <img
                src={conferenceConfig.payment.qrImagePath}
                alt="ICACET 2027 Official UPI QR Code"
                className="w-52 h-52 mx-auto rounded-lg bg-white p-2 border border-slate-200"
              />
              <p className="text-xs text-slate-600 mt-3">
                UPI ID: <strong>{conferenceConfig.payment.upiId}</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
