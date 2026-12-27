import { Mail, Phone, MapPin } from 'lucide-react';
import ConferenceEmblem from './ConferenceEmblem';
import { conferenceConfig } from '../config/conferenceConfig';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t-4 border-gold-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/icacet-logo.png"
                alt="ICACET 2027 Logo"
                className="w-11 h-11 object-contain"
              />
              <div>
                <div className="font-serif font-bold text-lg text-white">
                  {conferenceConfig.acronym}
                </div>
                <div className="text-xs text-gold-400">
                  {conferenceConfig.venue.department}
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg px-3 py-2 inline-block">
              <img
                src="/college-logo.png"
                alt="Santhigiri College of Computer Sciences"
                className="h-9 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {conferenceConfig.fullTitle}. Hosted by {conferenceConfig.venue.college},{' '}
              {conferenceConfig.venue.affiliation}.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="font-serif font-bold text-white text-base mb-2">
              Venue &amp; Contact
            </div>
            <div className="flex items-start gap-2 text-xs text-slate-300">
              <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
              <span>
                {conferenceConfig.venue.college}, {conferenceConfig.venue.addressLine1},{' '}
                {conferenceConfig.venue.addressLine2}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Phone className="w-4 h-4 text-gold-400 shrink-0" />
              <span>{conferenceConfig.venue.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Mail className="w-4 h-4 text-gold-400 shrink-0" />
              <a
                href={`mailto:${conferenceConfig.venue.email}`}
                className="hover:text-gold-400"
              >
                {conferenceConfig.venue.email}
              </a>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-serif font-bold text-white text-base mb-2">
              Quick Links
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a href="/#home" className="hover:text-gold-400">
                Home
              </a>
              <a href="/#tracks" className="hover:text-gold-400">
                Conference Tracks
              </a>
              <a href="/#guidelines" className="hover:text-gold-400">
                Author Guidelines
              </a>
              <a href="/#dates" className="hover:text-gold-400">
                Important Dates
              </a>
              <a href="/#registration" className="hover:text-gold-400">
                Fee Structure
              </a>
              <a href="/#submit" className="hover:text-gold-400">
                Submit / Login
              </a>
              <a href="/#payment" className="hover:text-gold-400">
                UPI Payment
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-navy-800 text-center text-xs text-slate-500">
          © 2027 {conferenceConfig.acronym} — Santhigiri College of Computer Sciences,
          Vazhithala. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
