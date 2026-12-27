import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, ShieldCheck, LogOut } from 'lucide-react';
import ConferenceEmblem from './ConferenceEmblem';
import { useAuth } from '../context/AuthContext';
import { conferenceConfig } from '../config/conferenceConfig';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Tracks', href: '#tracks' },
  { label: 'Guidelines', href: '#guidelines' },
  { label: 'Dates', href: '#dates' },
  { label: 'Fees', href: '#registration' },
  { label: 'Submit / Login', href: '#submit' },
  { label: 'Payment', href: '#payment' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleAnchorClick = (e, href) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      e.preventDefault();
      navigate(`/${href}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-navy-900/95 backdrop-blur border-b border-gold-500/30 text-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <ConferenceEmblem className="w-10 h-10 transition-transform group-hover:scale-105" />
            <div>
              <div className="font-serif font-bold text-lg leading-tight tracking-wide text-white">
                {conferenceConfig.acronym}
              </div>
              <div className="text-[11px] text-gold-400 font-medium tracking-wider uppercase">
                Shanthigiri College
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchorClick(e, item.href)}
                className="text-sm font-medium text-slate-200 hover:text-gold-400 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm transition-colors"
                >
                  {user.role === 'admin' ? (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      Admin Panel
                    </>
                  ) : (
                    <>
                      <LayoutDashboard className="w-4 h-4" />
                      Author Dashboard
                    </>
                  )}
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-600 text-slate-200 hover:bg-navy-800 text-sm transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <a
                href="#submit"
                onClick={(e) => handleAnchorClick(e, '#submit')}
                className="px-4 py-2 rounded-md bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm transition-colors"
              >
                Author Portal
              </a>
            )}
          </div>

          <button
            type="button"
            className="lg:hidden p-2 rounded-md text-slate-200 hover:text-white hover:bg-navy-800"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-navy-950 border-t border-navy-800 px-4 py-4 space-y-2">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleAnchorClick(e, item.href)}
              className="block py-2 px-3 rounded-md text-sm font-medium text-slate-200 hover:bg-navy-800 hover:text-gold-400"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 border-t border-navy-800 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="block text-center py-2 rounded-md bg-gold-500 text-navy-950 font-semibold text-sm"
                >
                  {user.role === 'admin' ? 'Admin Panel' : 'Author Dashboard'}
                </Link>
                <button
                  onClick={handleLogout}
                  className="py-2 rounded-md border border-slate-600 text-slate-200 text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <a
                href="#submit"
                onClick={(e) => handleAnchorClick(e, '#submit')}
                className="block text-center py-2 rounded-md bg-gold-500 text-navy-950 font-semibold text-sm"
              >
                Author Portal
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
