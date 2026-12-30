import React, { useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import HeroStreamStage from './components/HeroStreamStage';
import HowItWorksStory from './components/HowItWorksStory';
import SystemDeepDive from './components/SystemDeepDive';
import DeadAirCompare from './components/DeadAirCompare';
import PhoneRemoteAndAudience from './components/PhoneRemoteAndAudience';
import WaitlistModal from './components/WaitlistModal';

export default function App() {
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const { scrollYProgress } = useScroll();

  return (
    <div className="min-h-screen bg-[#050507] text-[#F2EFE9] font-jakarta">
      {/* Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX: scrollYProgress, transformOrigin: 'left' }}
        className="fixed top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#00E5B0] via-[#FFB800] to-[#FF3B30] z-50"
      />

      {/* Minimal Header */}
      <header className="fixed top-0 inset-x-0 z-40 bg-[#050507]/85 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#FF3B30] shadow-[0_0_12px_#FF3B30]" />
            <span className="font-syne font-bold tracking-tight text-sm sm:text-base text-[#F2EFE9]">
              SILENT STREAM
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-[11px] font-mono-tech uppercase tracking-widest text-neutral-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features &amp; Stack
            </a>
            <a href="#compare" className="hover:text-white transition-colors">
              Why Co-Host
            </a>
            <a href="#remote" className="hover:text-white transition-colors">
              Phone Remote
            </a>
          </nav>

          <button
            onClick={() => setWaitlistOpen(true)}
            className="px-4 py-2 bg-[#F2EFE9] text-[#050507] font-mono-tech text-[11px] uppercase tracking-wider font-semibold hover:bg-white transition-colors"
          >
            Join Waitlist
          </button>
        </div>
      </header>

      <main>
        <HeroStreamStage
          onOpenWaitlist={() => setWaitlistOpen(true)}
          audioOn={audioOn}
          setAudioOn={setAudioOn}
        />
        <HowItWorksStory />
        <SystemDeepDive audioOn={audioOn} />
        <div id="compare">
          <DeadAirCompare />
        </div>
        <PhoneRemoteAndAudience audioOn={audioOn} />
      </main>

      <WaitlistModal
        isOpen={waitlistOpen}
        onClose={() => setWaitlistOpen(false)}
        variant="broadcast"
      />
    </div>
  );
}
