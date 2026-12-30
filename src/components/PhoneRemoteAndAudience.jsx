import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Lock, Radio, ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';
import SpotlightGrid from './SpotlightGrid';
import { playClickSfx, playConfirmSfx } from '../utils/soundFx';

const REMOTE_MODES = [
  {
    id: 'on-air',
    icon: Radio,
    title: 'Direct what it says on stream',
    badge: 'Stream hears this',
    color: 'text-[#FF3B30]',
    examplePrompt: 'You tap on phone: “Act excited about that sniper shot”',
    exampleResult: 'Co-Host says out loud: “WAIT—DID YOU SEE THAT SHOT?! Chat, clip that right now!”',
  },
  {
    id: 'private',
    icon: Lock,
    title: 'Chat privately without viewers hearing',
    badge: 'Phone only · Silent on stream',
    color: 'text-[#00E5B0]',
    examplePrompt: 'You type on phone: “How long have I been live?”',
    exampleResult: 'Co-Host replies silently on your phone screen. Zero audio goes out to your stream.',
  },
  {
    id: 'panic',
    icon: ShieldAlert,
    title: 'One-tap panic mute',
    badge: 'Instant safety',
    color: 'text-[#FFB800]',
    examplePrompt: 'You tap: “STOP / MUTE”',
    exampleResult: 'The AI stops speaking instantly and waits silently until you unmute it.',
  },
];

const WHO_FOR = [
  {
    who: 'Mic-shy gamers',
    why: 'You’re great at games, hate hearing your own voice on mic, and still want a fun community.',
  },
  {
    who: 'Late-night & shared-room streamers',
    why: 'You live with family or roommates and can’t yell into a microphone at 1 AM.',
  },
  {
    who: 'Solo streamers',
    why: 'Talking nonstop for 5 hours is exhausting. Let your co-host carry the conversation.',
  },
];

export default function PhoneRemoteAndAudience({ audioOn = false }) {
  const [activeMode, setActiveMode] = useState(REMOTE_MODES[0]);
  const [contact, setContact] = useState('');
  const [joined, setJoined] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!contact.trim()) return;
    playConfirmSfx(audioOn);
    setJoined(true);
  };

  return (
    <>
      {/* SECTION: WHY YOUR PHONE IS THE SECRET REMOTE */}
      <section id="remote" className="py-24 sm:py-36 px-4 sm:px-6 border-t border-white/[0.08] bg-[#07080B]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FFB800]">
              <Smartphone className="w-3.5 h-3.5" />
              Your Phone = Secret Remote
            </span>
            <h2 className="font-syne text-3xl sm:text-5xl font-bold tracking-tight text-[#F2EFE9]">
              You’re always in control—without alt-tabbing.
            </h2>
            <p className="text-neutral-400 text-base leading-relaxed">
              Keep your phone next to your keyboard. Tell the AI what vibe to bring, ask it
              questions privately, or silence it in half a second.
            </p>

            {/* Preview Box */}
            <div className="border border-white/15 bg-[#050507] p-6 mt-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMode.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-4"
                >
                  <div className={`font-mono-tech text-[11px] uppercase tracking-wider ${activeMode.color}`}>
                    {activeMode.badge}
                  </div>
                  <div className="text-xs font-mono-tech text-neutral-400">
                    {activeMode.examplePrompt}
                  </div>
                  <p className="font-serif-display italic text-2xl sm:text-3xl text-[#F2EFE9] leading-snug">
                    {activeMode.exampleResult}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {REMOTE_MODES.map((mode) => {
              const Icon = mode.icon;
              const isSelected = activeMode.id === mode.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => {
                    playClickSfx(audioOn);
                    setActiveMode(mode);
                  }}
                  className={`w-full text-left py-8 sm:py-10 flex items-start gap-5 transition-opacity ${
                    isSelected ? 'opacity-100' : 'opacity-50 hover:opacity-85'
                  }`}
                >
                  <Icon className={`w-6 h-6 shrink-0 mt-1 ${mode.color}`} />
                  <div>
                    <div className="font-mono-tech text-[11px] uppercase tracking-widest text-neutral-500 mb-1.5">
                      {mode.badge}
                    </div>
                    <h3 className="font-syne text-2xl sm:text-3xl font-bold text-[#F2EFE9] mb-2">
                      {mode.title}
                    </h3>
                    <p className="text-sm text-neutral-400">{mode.examplePrompt}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION: WHO IT'S FOR + PROTOTYPE WAITLIST */}
      <section id="waitlist" className="py-24 sm:py-36 px-4 sm:px-6 border-t border-white/[0.08] bg-[#050507]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-14">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00E5B0] block mb-3">
              Made For
            </span>
            <h2 className="font-syne text-3xl sm:text-5xl font-bold tracking-tight text-[#F2EFE9]">
              Stream your way, with zero pressure to talk.
            </h2>
          </div>

          <SpotlightGrid className="mb-24">
            <div className="grid md:grid-cols-3 gap-px">
              {WHO_FOR.map((item) => (
                <div key={item.who} className="bg-[#06070A] p-8">
                  <h3 className="font-space text-xl font-bold text-[#F2EFE9] mb-3">{item.who}</h3>
                  <p className="text-sm text-neutral-400 leading-relaxed">{item.why}</p>
                </div>
              ))}
            </div>
          </SpotlightGrid>

          {/* Honest Prototype Signup */}
          <SpotlightGrid>
            <div className="bg-[#08090D] p-8 sm:p-16 flex flex-col lg:flex-row items-start lg:items-end justify-between gap-10">
            <div className="max-w-xl space-y-4">
              <div className="font-mono-tech text-[11px] uppercase tracking-widest text-[#FFB800]">
                Prototype Stage · Early Access
              </div>
              <h2 className="font-syne text-3xl sm:text-5xl font-bold text-[#F2EFE9] leading-[1]">
                Want to test it on your own stream?
              </h2>
              <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
                Right now the prototype works on Windows PCs with OBS, a 3D avatar app (like
                VSeeFace), and our mobile remote app. Leave your email or Discord to try early
                builds.
              </p>
            </div>

            <div className="w-full lg:w-auto lg:min-w-[400px]">
              {!joined ? (
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col sm:flex-row gap-px bg-white/15 border border-white/15"
                >
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Email or Discord @handle"
                    className="flex-1 px-4 py-4 bg-[#050507] text-sm text-white placeholder:text-neutral-600 outline-none"
                  />
                  <button
                    type="submit"
                    className="px-7 py-4 bg-[#FF3B30] hover:bg-[#e53228] text-white font-mono-tech uppercase tracking-wider text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors shrink-0"
                  >
                    Join Waitlist
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <div className="p-4 border border-[#00E5B0]/40 bg-[#00E5B0]/10 flex items-center gap-3 text-sm text-[#00E5B0]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>
                    You’re in! Saved <strong className="text-white">{contact}</strong> for early
                    prototype testing.
                  </span>
                </div>
              )}
            </div>
            </div>
          </SpotlightGrid>

          <footer className="mt-16 pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] font-mono-tech uppercase tracking-widest text-neutral-600">
            <span>SILENT STREAM AI CO-HOST · PROTOTYPE</span>
            <span>NO MIC · NO DEAD AIR</span>
          </footer>
        </div>
      </section>
    </>
  );
}
