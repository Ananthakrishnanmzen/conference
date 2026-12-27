import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import TracksSection from '../components/TracksSection';
import GuidelinesSection from '../components/GuidelinesSection';
import DatesSection from '../components/DatesSection';
import RegistrationSection from '../components/RegistrationSection';
import AuthPortalSection from '../components/AuthPortalSection';
import PaymentInfoSection from '../components/PaymentInfoSection';
import Footer from '../components/Footer';

export default function HomePage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      }
    }
  }, [hash]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <TracksSection />
        <GuidelinesSection />
        <DatesSection />
        <RegistrationSection />
        <AuthPortalSection />
        <PaymentInfoSection />
      </main>
      <Footer />
    </div>
  );
}
