import { useEffect, useState, useCallback } from 'react';
import {
  Users,
  Clock,
  CheckCircle2,
  CreditCard,
  Search,
  ExternalLink,
  Mail,
  ChevronDown,
  ChevronUp,
  FileEdit,
  Receipt,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ReviewModal from '../components/ReviewModal';
import VerifyPaymentModal from '../components/VerifyPaymentModal';
import api from '../services/api';

const FILTER_PILLS = [
  { key: 'All', label: 'All Participants', status: 'All', payment: 'All' },
  { key: 'Pending', label: 'Abstract Pending', status: 'Pending', payment: 'All' },
  { key: 'Accepted', label: 'Abstract Accepted', status: 'Accepted', payment: 'All' },
  { key: 'Rejected', label: 'Abstract Rejected', status: 'Rejected', payment: 'All' },
  {
    key: 'PaymentPending',
    label: 'Payment Pending',
    status: 'All',
    payment: 'Pending Verification',
  },
];

export default function AdminDashboard() {
  const [kpis, setKpis] = useState({
    totalParticipants: 0,
    pendingAbstracts: 0,
    acceptedAbstracts: 0,
    pendingPayments: 0,
  });
  const [participants, setParticipants] = useState([]);
  const [activeFilter, setActiveFilter] = useState(FILTER_PILLS[0]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [paymentTarget, setPaymentTarget] = useState(null);

  const [emailLogsOpen, setEmailLogsOpen] = useState(false);
  const [emailLogs, setEmailLogs] = useState([]);

  const fetchOverview = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/overview', {
        params: {
          status: activeFilter.status,
          payment: activeFilter.payment,
          search: search.trim(),
        },
      });
      setKpis(data.kpis);
      setParticipants(data.participants);
    } catch {
      toast.error('Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, [activeFilter, search]);

  const fetchEmailLogs = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/email-logs');
      setEmailLogs(data.logs || []);
    } catch {
      toast.error('Failed to load email logs.');
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOverview();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchOverview]);

  useEffect(() => {
    if (emailLogsOpen) {
      fetchEmailLogs();
    }
  }, [emailLogsOpen, fetchEmailLogs]);

  const handleStatusChange = async (submissionId, newStatus) => {
    try {
      await api.patch(`/admin/submissions/${submissionId}/status`, {
        abstract_status: newStatus,
      });
      toast.success(
        `Abstract marked as ${newStatus}.${
          newStatus !== 'Pending' ? ' Author notified via email.' : ''
        }`
      );
      fetchOverview();
      if (emailLogsOpen) fetchEmailLogs();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
            Conference Chair &amp; Committee
          </span>
          <h1 className="font-serif text-3xl font-bold text-navy-900 mt-1">
            ICACET 2027 Admin Review Dashboard
          </h1>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              Registered Participants
              <Users className="w-4 h-4 text-navy-800" />
            </div>
            <div className="text-3xl font-bold text-navy-900 mt-2">
              {kpis.totalParticipants}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              Abstracts Pending
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-3xl font-bold text-amber-700 mt-2">
              {kpis.pendingAbstracts}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              Abstracts Accepted
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-bold text-emerald-700 mt-2">
              {kpis.acceptedAbstracts}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              Payments Pending
              <CreditCard className="w-4 h-4 text-gold-600" />
            </div>
            <div className="text-3xl font-bold text-navy-900 mt-2">
              {kpis.pendingPayments}
            </div>
          </div>
        </div>

        {/* Filter Pills + Search */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {FILTER_PILLS.map((pill) => (
              <button
                key={pill.key}
                type="button"
                onClick={() => setActiveFilter(pill)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  activeFilter.key === pill.key
                    ? 'bg-navy-900 text-gold-400'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, college, paper..."
              className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
            />
          </div>
        </div>

        {/* Participants Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-navy-900 text-white text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-4">Author &amp; Institution</th>
                  <th className="py-3.5 px-4">Paper &amp; Track</th>
                  <th className="py-3.5 px-4">Manuscript Files</th>
                  <th className="py-3.5 px-4">Abstract Status</th>
                  <th className="py-3.5 px-4">Review &amp; Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">
                      Loading participants...
                    </td>
                  </tr>
                ) : participants.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">
                      No matching participants found.
                    </td>
                  </tr>
                ) : (
                  participants.map((p) => (
                    <tr key={p.user_id} className="hover:bg-slate-50 align-top">
                      <td className="py-4 px-4">
                        <div className="font-semibold text-navy-900">{p.name}</div>
                        <div className="text-xs text-slate-600">{p.email}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{p.college}</div>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">
                          {p.category} • ₹{p.amount_inr}
                        </span>
                      </td>

                      <td className="py-4 px-4 max-w-xs">
                        <div className="font-medium text-navy-900">
                          {p.paper_title || (
                            <span className="text-slate-400 italic">No paper title yet</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">{p.track}</div>
                      </td>

                      <td className="py-4 px-4 space-y-1.5 text-xs">
                        {p.abstract_url ? (
                          <a
                            href={p.abstract_url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-navy-900 font-medium underline"
                          >
                            Abstract <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-slate-400 block">Abstract: —</span>
                        )}
                        {p.full_paper_url ? (
                          <a
                            href={p.full_paper_url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-navy-900 font-medium underline"
                          >
                            Full Paper <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-slate-400 block">Full Paper: —</span>
                        )}
                        {p.camera_ready_url ? (
                          <a
                            href={p.camera_ready_url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-emerald-700 font-semibold underline"
                          >
                            Camera-Ready <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-slate-400 block">Camera-Ready: —</span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {p.abstract_status === 'Not Submitted' ? (
                          <span className="text-xs text-slate-400 font-medium">
                            Not Submitted
                          </span>
                        ) : (
                          <select
                            value={p.abstract_status}
                            onChange={(e) =>
                              handleStatusChange(p.submission_id, e.target.value)
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-gold-500"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        )}
                        {p.plagiarism_score !== null && p.plagiarism_score !== undefined && (
                          <div className="text-[11px] text-slate-600 mt-1.5">
                            Similarity: <strong>{p.plagiarism_score}%</strong>
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 space-y-2">
                        <button
                          type="button"
                          onClick={() => setReviewTarget(p)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white text-xs font-semibold transition-colors"
                        >
                          <FileEdit className="w-3.5 h-3.5" />
                          {p.review_comments ? 'Edit Review' : 'Add Review'}
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentTarget(p)}
                          className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                            p.payment_status === 'Pending Verification'
                              ? 'bg-amber-500 hover:bg-amber-600 text-white'
                              : p.payment_status === 'Verified'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          {p.payment_status}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Collapsible Automated Email Delivery Log */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setEmailLogsOpen((prev) => !prev)}
            className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50"
          >
            <div className="flex items-center gap-2.5">
              <Mail className="w-5 h-5 text-gold-600" />
              <div>
                <div className="font-serif font-bold text-navy-900 text-lg">
                  Automated Email Delivery Log
                </div>
                <div className="text-xs text-slate-500">
                  Audit recent registration, abstract status, review, and payment emails
                </div>
              </div>
            </div>
            {emailLogsOpen ? (
              <ChevronUp className="w-5 h-5 text-slate-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-500" />
            )}
          </button>

          {emailLogsOpen && (
            <div className="border-t border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase">
                    <th className="py-2.5 px-4">Timestamp</th>
                    <th className="py-2.5 px-4">Recipient</th>
                    <th className="py-2.5 px-4">Event</th>
                    <th className="py-2.5 px-4">Subject</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {emailLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        No email logs recorded yet.
                      </td>
                    </tr>
                  ) : (
                    emailLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-navy-900">
                          {log.recipient_email}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-600">
                          {log.event_type}
                        </td>
                        <td className="py-2.5 px-4 text-slate-800">{log.subject}</td>
                        <td className="py-2.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold ${
                              log.status === 'sent'
                                ? 'bg-emerald-50 text-emerald-700'
                                : log.status === 'logged_dev'
                                  ? 'bg-amber-50 text-amber-800'
                                  : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Footer />

      <ReviewModal
        participant={reviewTarget}
        onClose={() => setReviewTarget(null)}
        onSaved={() => {
          fetchOverview();
          if (emailLogsOpen) fetchEmailLogs();
        }}
      />

      <VerifyPaymentModal
        participant={paymentTarget}
        onClose={() => setPaymentTarget(null)}
        onSaved={() => {
          fetchOverview();
          if (emailLogsOpen) fetchEmailLogs();
        }}
      />
    </div>
  );
}
