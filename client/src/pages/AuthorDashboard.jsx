import { useEffect, useState, useCallback } from 'react';
import {
  FileText,
  Upload,
  Lock,
  CheckCircle2,
  Clock,
  XCircle,
  QrCode,
  Award,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PaymentModal from '../components/PaymentModal';
import { useAuth } from '../context/AuthContext';
import { conferenceConfig } from '../config/conferenceConfig';
import { uploadConferenceFile } from '../services/uploadService';
import api from '../services/api';

const ALLOWED_PAPER_EXTS = ['.pdf', '.doc', '.docx'];
const MAX_PAPER_BYTES = 10 * 1024 * 1024;

function validatePaperFile(file) {
  if (!file) return 'Please select a file.';
  const lower = file.name.toLowerCase();
  const hasValidExt = ALLOWED_PAPER_EXTS.some((ext) => lower.endsWith(ext));
  if (!hasValidExt) {
    return 'Only .pdf, .doc, and .docx files are allowed.';
  }
  if (file.size > MAX_PAPER_BYTES) {
    return 'File size exceeds the 10 MB maximum limit.';
  }
  return null;
}

function StatusBadge({ status }) {
  const styles = {
    'Not Submitted': 'bg-slate-100 text-slate-700 border-slate-300',
    Pending: 'bg-amber-50 text-amber-800 border-amber-300',
    Accepted: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    Rejected: 'bg-red-50 text-red-800 border-red-300',
    Unpaid: 'bg-slate-100 text-slate-700 border-slate-300',
    'Pending Verification': 'bg-amber-50 text-amber-800 border-amber-300',
    Verified: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
        styles[status] || styles['Not Submitted']
      }`}
    >
      {status === 'Accepted' || status === 'Verified' ? (
        <CheckCircle2 className="w-3.5 h-3.5" />
      ) : status === 'Rejected' ? (
        <XCircle className="w-3.5 h-3.5" />
      ) : (
        <Clock className="w-3.5 h-3.5" />
      )}
      {status}
    </span>
  );
}

export default function AuthorDashboard() {
  const { user } = useAuth();
  const [submission, setSubmission] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  // Stage 1: Abstract state
  const [paperTitle, setPaperTitle] = useState('');
  const [track, setTrack] = useState(conferenceConfig.tracks[0].title);
  const [abstractFile, setAbstractFile] = useState(null);
  const [uploadingAbstract, setUploadingAbstract] = useState(false);

  // Stage 2: Full paper state
  const [fullPaperFile, setFullPaperFile] = useState(null);
  const [uploadingFull, setUploadingFull] = useState(false);

  // Stage 3: Camera-ready state
  const [cameraFile, setCameraFile] = useState(null);
  const [uploadingCamera, setUploadingCamera] = useState(false);

  const fetchSubmission = useCallback(async () => {
    try {
      const { data } = await api.get('/submissions/me');
      setSubmission(data.submission);
      setPayment(data.payment);
      if (data.submission?.paper_title) setPaperTitle(data.submission.paper_title);
      if (data.submission?.track) setTrack(data.submission.track);
    } catch {
      toast.error('Failed to load your submission details.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmission();
  }, [fetchSubmission]);

  const handleAbstractSubmit = async (e) => {
    e.preventDefault();
    const errMsg = validatePaperFile(abstractFile);
    if (errMsg) {
      toast.error(errMsg);
      return;
    }

    setUploadingAbstract(true);
    try {
      const uploaded = await uploadConferenceFile(abstractFile, 'paper');
      const { data } = await api.post('/submissions/abstract', {
        paper_title: paperTitle.trim(),
        track,
        abstract_url: uploaded.url,
        abstract_filename: uploaded.filename,
      });
      setSubmission(data.submission);
      setAbstractFile(null);
      toast.success('Abstract submitted! Review turnaround is 3–5 business days.');
    } catch (err) {
      toast.error(err.response?.data?.error || err.message || 'Abstract upload failed.');
    } finally {
      setUploadingAbstract(false);
    }
  };

  const handleFullPaperSubmit = async (e) => {
    e.preventDefault();
    const errMsg = validatePaperFile(fullPaperFile);
    if (errMsg) {
      toast.error(errMsg);
      return;
    }

    setUploadingFull(true);
    try {
      const uploaded = await uploadConferenceFile(fullPaperFile, 'paper');
      const { data } = await api.post('/submissions/full-paper', {
        full_paper_url: uploaded.url,
        full_paper_filename: uploaded.filename,
      });
      setSubmission(data.submission);
      setFullPaperFile(null);
      toast.success('Full paper uploaded successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || err.message || 'Full paper upload failed.');
    } finally {
      setUploadingFull(false);
    }
  };

  const handleCameraReadySubmit = async (e) => {
    e.preventDefault();
    const errMsg = validatePaperFile(cameraFile);
    if (errMsg) {
      toast.error(errMsg);
      return;
    }

    setUploadingCamera(true);
    try {
      const uploaded = await uploadConferenceFile(cameraFile, 'paper');
      const { data } = await api.post('/submissions/camera-ready', {
        camera_ready_url: uploaded.url,
        camera_ready_filename: uploaded.filename,
      });
      setSubmission(data.submission);
      setCameraFile(null);
      toast.success('Camera-Ready manuscript uploaded successfully!');
    } catch (err) {
      toast.error(
        err.response?.data?.error || err.message || 'Camera-ready upload failed.'
      );
    } finally {
      setUploadingCamera(false);
    }
  };

  const abstractStatus = submission?.abstract_status || 'Not Submitted';
  const isFullUnlocked = abstractStatus === 'Accepted';
  const isCameraUnlocked = Boolean(submission?.review_comments?.trim());
  const canEditAbstract =
    abstractStatus === 'Not Submitted' || abstractStatus === 'Rejected';

  const steps = [
    {
      num: 1,
      title: 'Abstract',
      done: abstractStatus === 'Accepted',
      active: abstractStatus === 'Not Submitted' || abstractStatus === 'Pending' || abstractStatus === 'Rejected',
    },
    {
      num: 2,
      title: 'Full Paper',
      done: Boolean(submission?.full_paper_url),
      active: isFullUnlocked && !submission?.full_paper_url,
    },
    {
      num: 3,
      title: 'Review & Camera-Ready',
      done: Boolean(submission?.camera_ready_url),
      active: isCameraUnlocked && !submission?.camera_ready_url,
    },
    {
      num: 4,
      title: 'QR Payment',
      done: payment?.payment_status === 'Verified',
      active: payment?.payment_status === 'Pending Verification',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Top Author Header */}
        <div className="bg-navy-900 text-white rounded-2xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-4 border-gold-500">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Author Workspace • ICACET-{String(user?.id || 0).padStart(4, '0')}
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
              Welcome, {user?.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {user?.college} • Category: <strong>{user?.category}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPaymentModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm shrink-0 transition-colors"
          >
            <QrCode className="w-4 h-4" />
            {payment?.payment_status === 'Verified'
              ? 'Payment Verified'
              : 'Pay / Upload QR Receipt'}
          </button>
        </div>

        {/* 4-Step Visual Progress Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-8 shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {steps.map((s) => (
              <div
                key={s.num}
                className={`rounded-lg p-3.5 border flex items-center gap-3 ${
                  s.done
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : s.active
                      ? 'bg-gold-100 border-gold-400 text-navy-900'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    s.done
                      ? 'bg-emerald-600 text-white'
                      : s.active
                        ? 'bg-navy-900 text-gold-400'
                        : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {s.done ? '✓' : s.num}
                </div>
                <div className="text-xs sm:text-sm font-semibold">{s.title}</div>
              </div>
            ))}
          </div>
        </div>

        {loadingData ? (
          <div className="text-center py-16 text-slate-500">
            Loading your submission workflow...
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8">
            {/* Left 8 Columns: 3 Paper Stages */}
            <div className="lg:col-span-8 space-y-6">
              {/* STEP 1: ABSTRACT */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-gold-600" />
                    <h2 className="font-serif text-xl font-bold text-navy-900">
                      Step 1: Abstract Submission
                    </h2>
                  </div>
                  <StatusBadge status={abstractStatus} />
                </div>

                {abstractStatus === 'Pending' && (
                  <div className="mb-4 rounded-lg bg-amber-50 border border-amber-200 p-4 text-xs sm:text-sm text-amber-900">
                    Your abstract is currently under committee review. Standard review
                    turnaround is <strong>3–5 business days</strong>. You will receive an
                    automated email once a decision is made.
                  </div>
                )}

                {abstractStatus === 'Rejected' && (
                  <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-4 text-xs sm:text-sm text-red-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Your previous abstract was not accepted. You may revise your paper
                      details and upload an updated abstract below.
                    </span>
                  </div>
                )}

                {submission?.abstract_url && (
                  <div className="mb-4 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-navy-900">
                        {submission.paper_title}
                      </div>
                      <div className="text-slate-500 text-xs mt-0.5">
                        {submission.track}
                      </div>
                    </div>
                    <a
                      href={submission.abstract_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-navy-900 font-semibold underline text-xs"
                    >
                      {submission.abstract_filename || 'View Uploaded Abstract'}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {canEditAbstract && (
                  <form onSubmit={handleAbstractSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                        Paper Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={paperTitle}
                        onChange={(e) => setPaperTitle(e.target.value)}
                        placeholder="Enter full research paper title"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                        Conference Track *
                      </label>
                      <select
                        value={track}
                        onChange={(e) => setTrack(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gold-500"
                      >
                        {conferenceConfig.tracks.map((t) => (
                          <option key={t.id} value={`${t.code}: ${t.title}`}>
                            {t.code}: {t.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                        Abstract Document (.pdf, .doc, .docx — max 10 MB) *
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        required
                        onChange={(e) => setAbstractFile(e.target.files?.[0] || null)}
                        className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-md file:border-0 file:bg-navy-900 file:text-white file:font-semibold hover:file:bg-navy-800"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={uploadingAbstract}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-semibold text-sm"
                    >
                      <Upload className="w-4 h-4" />
                      {uploadingAbstract ? 'Uploading Abstract...' : 'Submit Abstract'}
                    </button>
                  </form>
                )}
              </div>

              {/* STEP 2: FULL PAPER */}
              <div
                className={`bg-white rounded-xl border p-6 shadow-sm ${
                  isFullUnlocked ? 'border-slate-200' : 'border-slate-200 opacity-75'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5">
                    {isFullUnlocked ? (
                      <Upload className="w-5 h-5 text-gold-600" />
                    ) : (
                      <Lock className="w-5 h-5 text-slate-400" />
                    )}
                    <h2 className="font-serif text-xl font-bold text-navy-900">
                      Step 2: Full Paper Upload
                    </h2>
                  </div>
                  {isFullUnlocked ? (
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gold-100 text-navy-900 border border-gold-400">
                      Deadline:{' '}
                      {submission?.full_paper_deadline
                        ? String(submission.full_paper_deadline).slice(0, 10)
                        : '2027-02-20'}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-500">
                      Locked until Abstract Accepted
                    </span>
                  )}
                </div>

                {!isFullUnlocked ? (
                  <p className="text-sm text-slate-500">
                    Full paper submission will unlock automatically once the review
                    committee accepts your abstract.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {submission?.full_paper_url && (
                      <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-medium text-emerald-900">
                          Uploaded: {submission.full_paper_filename}
                        </span>
                        <a
                          href={submission.full_paper_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-emerald-800 underline"
                        >
                          Download
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}

                    <form onSubmit={handleFullPaperSubmit} className="space-y-3">
                      <label className="block text-xs font-semibold text-navy-900">
                        {submission?.full_paper_url
                          ? 'Replace Full Paper (.pdf, .doc, .docx — max 10 MB)'
                          : 'Upload Full Paper (.pdf, .doc, .docx — max 10 MB)'}
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        required
                        onChange={(e) => setFullPaperFile(e.target.files?.[0] || null)}
                        className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-md file:border-0 file:bg-navy-900 file:text-white file:font-semibold hover:file:bg-navy-800"
                      />
                      <button
                        type="submit"
                        disabled={uploadingFull}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-semibold text-sm"
                      >
                        <Upload className="w-4 h-4" />
                        {uploadingFull ? 'Uploading Full Paper...' : 'Upload Full Paper'}
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {/* STEP 3: REVIEW & CAMERA READY */}
              <div
                className={`bg-white rounded-xl border p-6 shadow-sm ${
                  isCameraUnlocked ? 'border-slate-200' : 'border-slate-200 opacity-75'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5">
                    {isCameraUnlocked ? (
                      <Award className="w-5 h-5 text-gold-600" />
                    ) : (
                      <Lock className="w-5 h-5 text-slate-400" />
                    )}
                    <h2 className="font-serif text-xl font-bold text-navy-900">
                      Step 3: Review Corrections &amp; Camera-Ready Copy
                    </h2>
                  </div>
                  {isCameraUnlocked ? (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-navy-900 text-gold-400">
                      Plagiarism Score: {submission?.plagiarism_score ?? 'N/A'}%
                    </span>
                  ) : (
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-500">
                      Locked until Review Posted
                    </span>
                  )}
                </div>

                {!isCameraUnlocked ? (
                  <p className="text-sm text-slate-500">
                    Once the committee posts your plagiarism check score and reviewer
                    correction notes, Camera-Ready manuscript upload will unlock here.
                  </p>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-slate-50 border-l-4 border-gold-500 p-4 rounded-r-lg text-sm text-slate-800">
                      <div className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-1">
                        Reviewer Correction Notes
                      </div>
                      <p className="whitespace-pre-line">{submission.review_comments}</p>
                    </div>

                    {submission?.camera_ready_url && (
                      <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-medium text-emerald-900">
                          Camera-Ready Submitted: {submission.camera_ready_filename}
                        </span>
                        <a
                          href={submission.camera_ready_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-emerald-800 underline"
                        >
                          Download
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}

                    <form onSubmit={handleCameraReadySubmit} className="space-y-3">
                      <label className="block text-xs font-semibold text-navy-900">
                        Upload Camera-Ready Paper (.pdf, .doc, .docx — max 10 MB)
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        required
                        onChange={(e) => setCameraFile(e.target.files?.[0] || null)}
                        className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-md file:border-0 file:bg-navy-900 file:text-white file:font-semibold hover:file:bg-navy-800"
                      />
                      <button
                        type="submit"
                        disabled={uploadingCamera}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold text-sm"
                      >
                        <Upload className="w-4 h-4" />
                        {uploadingCamera
                          ? 'Uploading Camera-Ready...'
                          : 'Submit Camera-Ready Copy'}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>

            {/* Right 4 Columns: Flexible QR Payment Card */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm sticky top-24">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif text-lg font-bold text-navy-900">
                    Step 4: QR Payment
                  </h3>
                  <StatusBadge status={payment?.payment_status || 'Unpaid'} />
                </div>

                <div className="text-center bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4">
                  <img
                    src={conferenceConfig.payment.qrImagePath}
                    alt="ICACET 2027 UPI QR"
                    className="w-36 h-36 mx-auto bg-white p-1.5 rounded-lg border border-slate-200"
                  />
                  <div className="text-xs text-slate-600 mt-2">
                    UPI ID: <strong>{conferenceConfig.payment.upiId}</strong>
                  </div>
                  <div className="text-lg font-bold text-navy-900 mt-1">
                    Fee: ₹{payment?.amount_inr ?? 750} ({user?.category})
                  </div>
                </div>

                {payment?.transaction_id && (
                  <div className="text-xs bg-slate-50 rounded-lg p-3 mb-4 space-y-1 border border-slate-200">
                    <div>
                      <strong>UTR / Txn ID:</strong> {payment.transaction_id}
                    </div>
                    {payment.receipt_url && (
                      <div>
                        <a
                          href={payment.receipt_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-navy-900 font-semibold underline inline-flex items-center gap-1"
                        >
                          View Uploaded Receipt
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                    {payment.admin_note && (
                      <div className="text-slate-600 pt-1">
                        <strong>Committee Note:</strong> {payment.admin_note}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(true)}
                  className="w-full py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <QrCode className="w-4 h-4 text-gold-400" />
                  {payment?.payment_status === 'Unpaid' ||
                  payment?.payment_status === 'Rejected'
                    ? 'Upload Payment Receipt'
                    : 'Update Payment Proof'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />

      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        payment={payment}
        onSuccess={(updatedPayment) => setPayment(updatedPayment)}
      />
    </div>
  );
}
