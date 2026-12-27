import { useState } from 'react';
import { X, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function VerifyPaymentModal({ participant, onClose, onSaved }) {
  const [adminNote, setAdminNote] = useState(participant?.admin_note || '');
  const [saving, setSaving] = useState(false);

  if (!participant) return null;

  const isPdf = participant.receipt_filename?.toLowerCase().endsWith('.pdf') ||
    participant.receipt_url?.toLowerCase().endsWith('.pdf');

  const handleVerify = async (status) => {
    setSaving(true);
    try {
      await api.patch(`/admin/payments/${participant.user_id}/verify`, {
        payment_status: status,
        admin_note: adminNote.trim(),
      });
      toast.success(`Payment marked as ${status}. Author notified by email.`);
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update payment status.');
    } finally {
      setSaving(false);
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

        <h3 className="font-serif text-xl font-bold text-navy-900 mb-1">
          Inspect Payment Receipt
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          {participant.name} ({participant.category}) — Expected Fee:{' '}
          <strong>₹{participant.amount_inr}</strong>
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4 text-xs space-y-1.5">
          <div>
            <strong>Transaction / UTR ID:</strong>{' '}
            <span className="font-mono text-navy-900">
              {participant.transaction_id || 'Not Provided'}
            </span>
          </div>
          <div>
            <strong>Current Status:</strong> {participant.payment_status}
          </div>
          {participant.receipt_url && (
            <div className="pt-2">
              {isPdf ? (
                <a
                  href={participant.receipt_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-navy-900 font-semibold underline"
                >
                  Open Receipt PDF ({participant.receipt_filename})
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <div className="space-y-2">
                  <img
                    src={participant.receipt_url}
                    alt="Payment Receipt"
                    className="max-h-60 w-full object-contain rounded-lg border border-slate-200 bg-white"
                  />
                  <a
                    href={participant.receipt_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-navy-900 font-medium underline"
                  >
                    Open Full Size
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mb-4">
          <label className="block text-xs font-semibold text-navy-900 mb-1.5">
            Admin Note (optional — included in email if rejected)
          </label>
          <input
            type="text"
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder="e.g., UTR matched in SBI statement"
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
          />
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleVerify('Rejected')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 font-semibold text-sm"
          >
            <XCircle className="w-4 h-4" />
            Reject Receipt
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleVerify('Verified')}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm"
          >
            <CheckCircle className="w-4 h-4" />
            Verify Payment
          </button>
        </div>
      </div>
    </div>
  );
}
