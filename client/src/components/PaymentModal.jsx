import { useState } from 'react';
import { X, Upload, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import { conferenceConfig } from '../config/conferenceConfig';
import { uploadConferenceFile } from '../services/uploadService';
import api from '../services/api';

export default function PaymentModal({ isOpen, onClose, payment, onSuccess }) {
  const [transactionId, setTransactionId] = useState(payment?.transaction_id || '');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!transactionId.trim()) {
      toast.error('Please enter your UPI Transaction / UTR ID.');
      return;
    }
    if (!file) {
      toast.error('Please select your payment receipt (.png, .jpg, .jpeg, or .pdf).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Receipt file must be 5 MB or smaller.');
      return;
    }

    setSubmitting(true);
    try {
      const uploaded = await uploadConferenceFile(file, 'receipt');
      const { data } = await api.post('/payments/submit', {
        transaction_id: transactionId.trim(),
        receipt_url: uploaded.url,
        receipt_filename: uploaded.filename,
      });
      toast.success('Payment proof submitted for verification!');
      onSuccess(data.payment);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message || 'Payment upload failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative my-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-navy-900 mb-4">
          <QrCode className="w-5 h-5 text-gold-600" />
          <h3 className="font-serif text-xl font-bold">Upload UPI Payment Proof</h3>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-5 flex flex-col sm:flex-row items-center gap-4">
          <img
            src={conferenceConfig.payment.qrImagePath}
            alt="UPI QR"
            className="w-28 h-28 rounded-lg bg-white p-1.5 border border-slate-200 shrink-0"
          />
          <div className="text-xs space-y-1 text-slate-700">
            <div className="font-semibold text-navy-900 text-sm">
              Applicable Fee: ₹{payment?.amount_inr ?? 750}
            </div>
            <div>
              <strong>UPI ID:</strong> {conferenceConfig.payment.upiId}
            </div>
            <div>
              <strong>Account:</strong> {conferenceConfig.payment.accountName}
            </div>
            <div className="text-slate-500">
              Scan the QR code with any UPI app, then enter the 12-digit UTR /
              Transaction ID and attach the screenshot below.
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">
              UPI Transaction / UTR Reference ID *
            </label>
            <input
              type="text"
              required
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="e.g., 409827163542"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">
              Payment Receipt Screenshot / PDF (max 5 MB) *
            </label>
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.pdf"
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-md file:border-0 file:bg-navy-900 file:text-white file:font-semibold hover:file:bg-navy-800"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold text-sm"
            >
              <Upload className="w-4 h-4" />
              {submitting ? 'Uploading...' : 'Submit Payment Proof'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
