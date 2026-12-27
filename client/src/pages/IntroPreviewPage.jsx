import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import CinematicIntro3D from '../components/CinematicIntro3D';

export default function IntroPreviewPage() {
  return (
    <div className="relative min-h-screen bg-[#020712]">
      <CinematicIntro3D standalone />
      <Link
        to="/"
        className="fixed top-5 left-5 z-50 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-navy-900/70 hover:bg-navy-800/85 backdrop-blur-md border border-cyan-400/30 text-xs font-semibold text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
        Back to Conference Site
      </Link>
    </div>
  );
}
