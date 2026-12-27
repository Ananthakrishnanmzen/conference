import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, LogIn, KeyRound, X, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const CATEGORIES = ['UG', 'PG', 'Research Scholar', 'Faculty', 'Industry'];

export default function AuthPortalSection() {
  const [activeTab, setActiveTab] = useState('register');
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    phone: '',
    college: '',
    category: 'PG',
    password: '',
  });

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  const { user, register, login } = useAuth();
  const navigate = useNavigate();

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const createdUser = await register(regForm);
      toast.success('Registration successful! Welcome to ICACET 2027.');
      navigate(createdUser.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const loggedIn = await login(loginForm.email, loginForm.password);
      toast.success(`Welcome back, ${loggedIn.name}!`);
      navigate(loggedIn.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: forgotEmail });
      toast.success(data.message || 'Reset instructions sent.');
      setForgotOpen(false);
      setForgotEmail('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Unable to send reset link.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <section id="submit" className="py-16 md:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
            Author &amp; Reviewer Portal
          </span>
          <h2 className="font-serif text-3xl font-bold text-navy-900 mt-2">
            Register or Sign In to Submit
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            Create an author account to upload your abstract, track review status, and
            submit your final paper.
          </p>
        </div>

        {user ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
            <div className="text-sm text-slate-600">
              Signed in as <strong className="text-navy-900">{user.name}</strong> (
              {user.email})
            </div>
            <Link
              to={user.role === 'admin' ? '/admin' : '/dashboard'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm transition-colors"
            >
              Go to {user.role === 'admin' ? 'Admin Review Dashboard' : 'Author Dashboard'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className={`py-4 px-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  activeTab === 'register'
                    ? 'bg-white text-navy-900 border-b-2 border-gold-500'
                    : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                New Author Registration
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('login')}
                className={`py-4 px-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  activeTab === 'login'
                    ? 'bg-white text-navy-900 border-b-2 border-gold-500'
                    : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                <LogIn className="w-4 h-4" />
                Author / Admin Login
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {activeTab === 'register' ? (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={regForm.name}
                        onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                        placeholder="Dr. / Mr. / Ms. Full Name"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={regForm.email}
                        onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                        placeholder="author@institution.edu"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={regForm.phone}
                        onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                        placeholder="+91 98470 00000"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                        Delegate Category *
                      </label>
                      <select
                        value={regForm.category}
                        onChange={(e) =>
                          setRegForm({ ...regForm, category: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gold-500"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                      College / University / Organization *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.college}
                      onChange={(e) => setRegForm({ ...regForm, college: e.target.value })}
                      placeholder="Institution Name, City"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                      Portal Password (min. 6 characters) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regForm.password}
                      onChange={(e) =>
                        setRegForm({ ...regForm, password: e.target.value })
                      }
                      placeholder="Create a secure password"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-semibold text-sm transition-colors"
                  >
                    {loading ? 'Creating Account...' : 'Register & Open Author Dashboard'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                      Registered Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={loginForm.email}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, email: e.target.value })
                      }
                      placeholder="author@institution.edu"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-navy-900">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setForgotOpen(true)}
                        className="text-xs font-medium text-gold-600 hover:underline inline-flex items-center gap-1"
                      >
                        <KeyRound className="w-3 h-3" />
                        Forgot Password?
                      </button>
                    </div>
                    <input
                      type="password"
                      required
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, password: e.target.value })
                      }
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-semibold text-sm transition-colors"
                  >
                    {loading ? 'Signing In...' : 'Sign In to Portal'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl relative">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-xl font-bold text-navy-900 mb-2">
              Reset Your Password
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              Enter your registered email address and we will send a secure 1-hour
              password reset link.
            </p>
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="author@institution.edu"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
              />
              <button
                type="submit"
                disabled={forgotLoading}
                className="w-full py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm"
              >
                {forgotLoading ? 'Sending Reset Link...' : 'Send Password Reset Link'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
