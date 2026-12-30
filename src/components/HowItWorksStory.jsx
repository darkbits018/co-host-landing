import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MicOff, Eye, Sparkles } from 'lucide-react';
import SpotlightGrid from './SpotlightGrid';

const STEPS = [
  {
    num: '01',
    icon: MicOff,
    title: 'You play completely silent.',
    body: 'Keep your microphone unplugged or muted. Play your game like normal—no forcing yourself to talk for four hours straight.',
    image: '/images/silent-desk.jpg',
    imageAlt: 'Silent gamer playing without a microphone at dark desk',
    visualLabel: 'YOUR MIC',
    visualValue: 'MUTED (0 dB)',
    accent: 'text-[#FF3B30]',
  },
  {
    num: '02',
    icon: Eye,
    title: 'The AI watches your screen & chat.',
    body: 'It peeks at your game every few seconds to know when you are in a boss fight or menu, while reading your live Twitch and YouTube chat.',
    image: '/images/gameplay-boss.jpg',
    imageAlt: 'Action RPG boss fight gameplay frame',
    visualLabel: 'AI SEES',
    visualValue: '“Boss fight phase 2” + live chat',
    accent: 'text-[#FFB800]',
  },
  {
    num: '03',
    icon: Sparkles,
    title: 'Your 3D co-host speaks for you.',
    body: 'A virtual character on your stream talks out loud in a natural emotional voice, cracks jokes with viewers, and moves its face and mouth in sync.',
    image: '/images/obs-broadcast.jpg',
    imageAlt: '3D VTuber co-host live inside an OBS cyberpunk game stream',
    visualLabel: 'ON STREAM',
    visualValue: 'Talking 3D Avatar + Live Voice',
    accent: 'text-[#00E5B0]',
  },
];

export default function HowItWorksStory() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const lineX = useTransform(scrollYProgress, [0, 1], ['4%', '-14%']);

  return (
    <section
      id="how-it-works"
      ref={ref}
      className="py-24 sm:py-36 border-t border-white/[0.08] bg-[#07080B] overflow-hidden"
    >
      <motion.div
        style={{ x: lineX }}
        className="mb-16 sm:mb-24 font-syne text-5xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tighter text-white/[0.05] whitespace-nowrap select-none pointer-events-none"
      >
        YOU PLAY SILENTLY · AI HOSTS YOUR STREAM · YOU STEER FROM PHONE
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-16">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00E5B0] block mb-3">
            How It Works in 3 Steps
          </span>
          <h2 className="font-syne text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F2EFE9]">
            Think of it as a partner sitting next to you on stream.
          </h2>
        </div>

        <SpotlightGrid>
          <div className="grid md:grid-cols-3 gap-px">
            {STEPS.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.num}
                  className="bg-[#050507] flex flex-col justify-between overflow-hidden group"
                >
                  {/* Real Visual Frame */}
                  <div className="relative h-52 overflow-hidden border-b border-white/[0.08]">
                    <img
                      src={s.image}
                      alt={s.imageAlt}
                      className="w-full h-full object-cover object-center brightness-90 group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/20 to-transparent" />
                    <div className="absolute top-4 left-5 right-5 flex items-center justify-between">
                      <span className={`font-mono-tech text-xs px-2.5 py-1 bg-black/75 backdrop-blur-md border border-white/10 ${s.accent}`}>
                        STEP {s.num}
                      </span>
                      <span className="p-2 bg-black/75 backdrop-blur-md border border-white/10">
                        <Icon className={`w-4 h-4 ${s.accent}`} />
                      </span>
                    </div>
                  </div>

                  <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-syne text-2xl sm:text-[26px] font-bold text-[#F2EFE9] mb-3 leading-tight">
                        {s.title}
                      </h3>
                      <p className="text-sm text-neutral-400 leading-relaxed">{s.body}</p>
                    </div>

                    <div className="mt-7 pt-4 border-t border-white/[0.08] flex items-center justify-between">
                      <span className="font-mono-tech text-[10px] uppercase tracking-widest text-neutral-500">
                        {s.visualLabel}
                      </span>
                      <span className="font-mono-tech text-xs text-[#F2EFE9]">{s.visualValue}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </SpotlightGrid>
      </div>
    </section>
  );
}
