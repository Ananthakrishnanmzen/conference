import { useState, useEffect } from 'react';
import { X, FileCheck2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function ReviewModal({ participant, onClose, onSaved }) {
  const [plagiarismScore, setPlagiarismScore] = useState('');
  const [reviewComments, setReviewComments] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (participant) {
      setPlagiarismScore(
        participant.plagiarism_score !== null && participant.plagiarism_score !== undefined
          ? String(participant.plagiarism_score)
          : ''
      );
      setReviewComments(participant.review_comments || '');
    }
  }, [participant]);

  if (!participant) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch(`/admin/submissions/${participant.submission_id}/review`, {
        plagiarism_score: Number(plagiarismScore),
        review_comments: reviewComments.trim(),
      });
      toast.success('Review notes saved & automated feedback email dispatched!');
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save review notes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-navy-900 mb-1">
          <FileCheck2 className="w-5 h-5 text-gold-600" />
          <h3 className="font-serif text-xl font-bold">
            Plagiarism &amp; Review Feedback
          </h3>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Author: <strong>{participant.name}</strong> —{' '}
          {participant.paper_title || 'Untitled Paper'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">
              Plagiarism Similarity Score (%) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              required
              value={plagiarismScore}
              onChange={(e) => setPlagiarismScore(e.target.value)}
              placeholder="e.g. 8.5"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">
              Reviewer Correction Notes *
            </label>
            <textarea
              rows={5}
              required
              value={reviewComments}
              onChange={(e) => setReviewComments(e.target.value)}
              placeholder="Provide detailed feedback and required formatting/content corrections. Saving this unlocks Camera-Ready upload for the author."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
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
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-semibold text-sm"
            >
              {saving ? 'Saving & Notifying...' : 'Save Review & Unlock Camera-Ready'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
