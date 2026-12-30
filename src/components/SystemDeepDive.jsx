import React, { useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useMotionValueEvent,
} from 'framer-motion';
import {
  Eye,
  MessageSquare,
  Cpu,
  Volume2,
  Smile,
  ShieldCheck,
  Layers,
  MicOff,
  Smartphone,
  ArrowUpRight,
} from 'lucide-react';
import SpotlightGrid from './SpotlightGrid';
import StudioShader3D from './three/StudioShader3D';
import { playClickSfx } from '../utils/soundFx';

const FEATURES = [
  {
    id: 'vision',
    num: '01',
    icon: Eye,
    name: 'Live Screen Vision',
    stack: 'Gemini 2.5 Flash · 15s',
    color: '#00E5B0',
    desc: 'Sees your gameplay every 15 seconds so the co-host knows when you’re in a boss fight, looting, or stuck in a menu.',
    image: '/images/gameplay-boss.jpg',
    overlayTag: 'SCANNING GAMEPLAY · BOSS PHASE 2',
  },
  {
    id: 'chat',
    num: '02',
    icon: MessageSquare,
    name: 'Twitch & YouTube Chat',
    stack: 'twitchio · pytchat',
    color: '#38BDF8',
    desc: 'Reads live chat from both platforms simultaneously, replies to viewers by name, and fills quiet stretches automatically.',
    image: '/images/chat-stream.jpg',
    overlayTag: 'TWITCH + YOUTUBE · AUTO-BANTER',
  },
  {
    id: 'brain',
    num: '03',
    icon: Cpu,
    name: 'Ultra-Fast Brain & Memory',
    stack: 'Groq (Llama 3) · TinyDB',
    color: '#FFB800',
    desc: 'Generates witty replies in milliseconds, swaps between On-Air Co-Host and Off-Air Companion, and remembers inside jokes.',
    image: null,
    useShader: true,
    overlayTag: '100-MSG MEMORY · [EMO: EXCITED]',
  },
  {
    id: 'voice',
    num: '04',
    icon: Volume2,
    name: 'Human-Like Emotional Voice',
    stack: 'ElevenLabs · VoiceMeeter',
    color: '#F472B6',
    desc: 'Speaks with genuine excitement, sarcasm, or calm warmth—not flat robotic TTS—routed straight into VoiceMeeter for OBS.',
    image: '/images/voice-studio.jpg',
    overlayTag: 'ELEVENLABS · VOICEMEETER VAIO',
  },
  {
    id: 'vtuber',
    num: '05',
    icon: Smile,
    name: '3D VTuber Expressions',
    stack: 'VSeeFace · OSC (:39539)',
    color: '#00E5B0',
    desc: 'Animates any .vrm character with real facial moods (Joy, Fun, Angry, Sorrow), blinking, head tilt, and synced lip movement.',
    image: '/images/cohost-vtuber.jpg',
    overlayTag: 'JOY 82% · LIP-SYNC ACTIVE',
  },
  {
    id: 'safety',
    num: '06',
    icon: ShieldCheck,
    name: 'Phone Remote & Safety',
    stack: 'Expo App · FastAPI WS',
    color: '#FF3B30',
    desc: 'Secretly steer the AI from your phone, chat privately off-stream, block banned topics, or hit instant Mute.',
    image: '/images/phone-remote.jpg',
    overlayTag: 'PRIVATE CONSOLE · KILLSWITCH READY',
  },
];

const PIPELINE_STEPS = [
  {
    id: 'inputs',
    num: '01',
    short: 'Inputs',
    title: 'Game Screen, Live Chat & Your Phone',
    summary:
      'Your PC captures a lightweight game snapshot every 15s while listening to Twitch/YouTube chat and secret cues from your phone.',
    badges: ['Gemini 2.5 Flash', 'Twitch + YouTube', 'Phone Remote'],
    color: '#00E5B0',
  },
  {
    id: 'brain',
    num: '02',
    short: 'Groq Brain',
    title: 'Groq AI Writes Banter + Emotion Tag',
    summary:
      'Groq merges what’s on screen with your 100-message memory and writes a punchy, human line tagged with how it should feel.',
    badges: ['Groq · Llama 3', 'Long-Term Memory', '[EMO: mood, int]'],
    color: '#FFB800',
  },
  {
    id: 'safety',
    num: '03',
    short: 'Safety Gate',
    title: 'Instant Filter & Killswitch Check',
    summary:
      'Before any sound leaves your PC, the line passes profanity, banned-topic, repeat-spam, and phone Killswitch checks.',
    badges: ['Profanity Filter', 'Cooldowns', 'Panic Mute'],
    color: '#38BDF8',
  },
  {
    id: 'voice',
    num: '04',
    short: 'ElevenLabs Voice',
    title: 'Emotional Speech via ElevenLabs + VoiceMeeter',
    summary:
      'The mood tag is stripped from text and ElevenLabs synthesizes natural, expressive speech—routed cleanly through VoiceMeeter.',
    badges: ['ElevenLabs TTS', 'Edge / Google Backup', 'VoiceMeeter'],
    color: '#F472B6',
  },
  {
    id: 'avatar',
    num: '05',
    short: '3D Avatar + OBS',
    title: 'VSeeFace Lip-Sync & Live Stream Output',
    summary:
      'VSeeFace animates facial blendshapes from the mood tag while VoiceMeeter audio moves the mouth—live inside your OBS broadcast.',
    badges: ['VSeeFace (.vrm)', 'OSC :39539', 'OBS Studio'],
    color: '#FF3B30',
  },
];

function RealisticStageCanvas({ activeIndex, lineScale }) {
  const stageRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 18 });
  const sy = useSpring(my, { stiffness: 120, damping: 18 });
  const rotY = useTransform(sx, [-0.5, 0.5], [-6, 6]);
  const rotX = useTransform(sy, [-0.5, 0.5], [5, -5]);

  const activeStep = PIPELINE_STEPS[activeIndex] || PIPELINE_STEPS[0];

  const handleMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handleMove}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      style={{ perspective: 1000 }}
      className="relative h-[490px] sm:h-[540px] bg-[#06070A] overflow-hidden flex flex-col justify-between"
    >
      {/* Silky WebGL GLSL Shader Backdrop */}
      <div className="absolute inset-0 z-0 opacity-75 pointer-events-none">
        <StudioShader3D stageIndex={activeIndex} isSpeaking={activeIndex === 3 || activeIndex === 4} />
      </div>

      {/* Top Scroll Progress Bar */}
      <div className="relative z-20 p-5 sm:p-6 pointer-events-none">
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-neutral-300">
            LIVE ARCHITECTURE · SCROLL OR TILT
          </span>
          <span
            className="font-mono-tech text-[11px] font-semibold"
            style={{ color: activeStep.color }}
          >
            STAGE {activeStep.num} / 05
          </span>
        </div>
        <div className="h-[2px] w-full bg-white/15 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#00E5B0] via-[#FFB800] to-[#FF3B30] origin-left"
            style={{ scaleX: lineScale }}
          />
        </div>
      </div>

      {/* Center 3D-Perspective Realistic Visual Composition */}
      <motion.div
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }}
        className="relative z-10 flex-1 px-5 sm:px-8 flex items-center justify-center"
      >
        <AnimatePresence mode="wait">
          {activeIndex === 0 && (
            <motion.div
              key="vis-0"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.35 }}
              className="relative w-full h-64 sm:h-72 border border-white/20 overflow-hidden shadow-2xl"
            >
              <img
                src="/images/gameplay-boss.jpg"
                alt="Game screen scanned by Gemini Vision"
                className="w-full h-full object-cover"
              />
              {/* Animated Vision Scan Beam */}
              <motion.div
                animate={{ top: ['6%', '88%', '6%'] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-x-0 h-0.5 bg-[#00E5B0] shadow-[0_0_16px_#00E5B0]"
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/80 backdrop-blur-md border border-[#00E5B0]/50 font-mono-tech text-[10px] text-[#00E5B0]">
                GEMINI VISION · SCANNING GAMEPLAY (15s)
              </div>
              <div className="absolute bottom-3 right-3 px-3 py-1.5 bg-black/80 backdrop-blur-md border border-white/15 font-mono-tech text-[10px] text-white flex items-center gap-2">
                <Smartphone className="w-3 h-3 text-[#FFB800]" />
                + Twitch Chat &amp; Phone Cue
              </div>
            </motion.div>
          )}

          {activeIndex === 1 && (
            <motion.div
              key="vis-1"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.35 }}
              className="relative w-full h-64 sm:h-72 border border-[#FFB800]/35 overflow-hidden bg-black/60 backdrop-blur-xl shadow-2xl p-5 flex flex-col justify-between"
            >
              <img
                src="/images/gameplay-boss.jpg"
                alt="Gameplay context"
                className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm"
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="font-mono-tech text-[10px] text-[#FFB800] uppercase tracking-widest">
                  Groq Brain · Processing Context + 100-Msg Memory
                </span>
              </div>
              <div className="relative z-10 space-y-3">
                <div className="text-xs font-mono-tech text-neutral-400">
                  Input: Boss phase 2 + “kuro: insane dodge” + remembered inside jokes
                </div>
                <p className="font-serif-display italic text-2xl sm:text-3xl text-[#F2EFE9] leading-snug">
                  “Zero words on the mic and they still clutched that boss at 1 HP!”
                </p>
              </div>
              <div className="relative z-10 inline-flex self-start px-3 py-1 bg-[#FFB800]/20 border border-[#FFB800]/50 font-mono-tech text-[10px] text-[#FFB800]">
                ATTACHED MOOD: [EMO: excited, int: 8]
              </div>
            </motion.div>
          )}

          {activeIndex === 2 && (
            <motion.div
              key="vis-2"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.35 }}
              className="relative w-full h-64 sm:h-72 border border-sky-400/35 bg-black/65 backdrop-blur-xl p-6 flex flex-col justify-between shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] text-sky-400 uppercase tracking-widest">
                  PRE-VOICE SAFETY SHIELD
                </span>
                <ShieldCheck className="w-5 h-5 text-[#00E5B0]" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { title: 'Profanity & Topics', state: 'CLEAN ✓' },
                  { title: 'Repeat Spam', state: 'FRESH ✓' },
                  { title: 'Phone Killswitch', state: 'READY ✓' },
                ].map((c) => (
                  <div
                    key={c.title}
                    className="p-3.5 border border-white/10 bg-white/[0.03] text-center"
                  >
                    <div className="text-xs font-semibold text-white mb-1">{c.title}</div>
                    <div className="font-mono-tech text-[10px] text-[#00E5B0]">{c.state}</div>
                  </div>
                ))}
              </div>
              <div className="font-mono-tech text-[11px] text-neutral-300">
                Every line is cleared here before ElevenLabs ever speaks a word out loud.
              </div>
            </motion.div>
          )}

          {activeIndex === 3 && (
            <motion.div
              key="vis-3"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.35 }}
              className="relative w-full h-64 sm:h-72 border border-pink-400/40 overflow-hidden shadow-2xl"
            >
              <img
                src="/images/voice-studio.jpg"
                alt="VoiceMeeter audio fader console and level meters"
                className="w-full h-full object-cover brightness-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/80 border border-white/15 font-mono-tech text-[10px] text-pink-300 flex items-center gap-1.5">
                <MicOff className="w-3 h-3 text-[#FF3B30]" />
                YOUR MIC: MUTED · ELEVENLABS VIA VOICEMEETER
              </div>
              <div className="absolute bottom-4 left-4 right-4 flex items-end gap-1 h-12">
                {Array.from({ length: 30 }).map((_, i) => (
                  <motion.span
                    key={i}
                    className="flex-1 bg-gradient-to-t from-pink-500 to-amber-300"
                    animate={{
                      height: [`${20 + ((i * 21) % 75)}%`, `${35 + ((i * 29) % 65)}%`],
                    }}
                    transition={{
                      duration: 0.4,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      delay: i * 0.03,
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {activeIndex === 4 && (
            <motion.div
              key="vis-4"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.35 }}
              className="relative w-full h-64 sm:h-72 border border-[#FF3B30]/50 overflow-hidden shadow-2xl"
            >
              <img
                src="/images/obs-broadcast.jpg"
                alt="OBS live stream with 3D VTuber co-host"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/35" />

              <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/80 border border-[#FF3B30]/50 font-mono-tech text-[10px] text-[#FF3B30]">
                OBS LIVE STREAM · VSEEFACE LIP-SYNC ACTIVE
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Bottom Active Step Footer */}
      <div className="relative z-20 p-5 sm:p-6 bg-gradient-to-t from-[#050507] via-[#050507]/85 to-transparent pointer-events-none">
        <div className="font-space font-bold text-lg text-[#F2EFE9] mb-2">
          {activeStep.short} — {activeStep.title}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {activeStep.badges.map((b) => (
            <span
              key={b}
              className="px-2.5 py-1 border border-white/15 bg-black/75 backdrop-blur-md font-mono-tech text-[10px] text-neutral-200"
            >
              {b}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SystemDeepDive({ audioOn = false }) {
  const [activeFeatureIdx, setActiveFeatureIdx] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const pipelineRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: pipelineRef,
    offset: ['start 65%', 'end 55%'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0.05, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(
      PIPELINE_STEPS.length - 1,
      Math.max(0, Math.floor(latest * PIPELINE_STEPS.length))
    );
    setActiveIndex(idx);
  });

  return (
    <section
      id="features"
      className="py-24 sm:py-36 px-4 sm:px-6 border-t border-white/[0.08] bg-[#050507]"
    >
      <div className="max-w-7xl mx-auto">
        {/* PART 1: KINETIC STUDIO FEATURE INDEX + LIVE PREVIEW */}
        <div className="max-w-3xl mb-14">
          <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00E5B0] mb-3">
            <Layers className="w-3.5 h-3.5" />
            Everything Included
          </span>
          <h2 className="font-syne text-3xl sm:text-5xl font-bold tracking-tight text-[#F2EFE9] mb-4">
            What the Co-Host actually does for your stream.
          </h2>
          <p className="text-neutral-400 text-base sm:text-lg leading-relaxed">
            Hover or tap any capability below to inspect how the six modules work behind the scenes.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-32">
          {/* LEFT: Interactive Editorial Rows */}
          <div className="lg:col-span-7 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              const isSelected = idx === activeFeatureIdx;
              return (
                <button
                  key={feat.id}
                  type="button"
                  onMouseEnter={() => setActiveFeatureIdx(idx)}
                  onClick={() => {
                    playClickSfx(audioOn);
                    setActiveFeatureIdx(idx);
                  }}
                  className={`w-full text-left py-6 sm:py-7 transition-all group ${
                    isSelected ? 'opacity-100' : 'opacity-50 hover:opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span
                        className="font-mono-tech text-xs w-6"
                        style={{ color: isSelected ? feat.color : '#737373' }}
                      >
                        {feat.num}
                      </span>
                      <Icon
                        className="w-5 h-5 shrink-0 transition-transform duration-300 group-hover:scale-110"
                        style={{ color: isSelected ? feat.color : '#a3a3a3' }}
                      />
                      <h3 className="font-syne text-xl sm:text-2xl font-bold text-[#F2EFE9]">
                        {feat.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="hidden sm:inline font-mono-tech text-[10px] uppercase tracking-wider text-neutral-500">
                        {feat.stack}
                      </span>
                      <ArrowUpRight
                        className={`w-4 h-4 transition-transform duration-300 ${
                          isSelected ? 'translate-x-0.5 -translate-y-0.5 text-white' : 'text-neutral-600'
                        }`}
                      />
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isSelected && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <p className="pl-10 pt-3 pr-6 text-sm text-neutral-300 leading-relaxed">
                          {feat.desc}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Sticky Live Visual Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <SpotlightGrid>
              <div className="relative h-[360px] sm:h-[430px] bg-[#06070A] overflow-hidden flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={FEATURES[activeFeatureIdx].id}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0"
                  >
                    {FEATURES[activeFeatureIdx].useShader ? (
                      <StudioShader3D stageIndex={1} isSpeaking={true} />
                    ) : (
                      <img
                        src={FEATURES[activeFeatureIdx].image}
                        alt={FEATURES[activeFeatureIdx].name}
                        className="w-full h-full object-cover brightness-80"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/35 to-transparent" />
                  </motion.div>
                </AnimatePresence>

                <div className="relative z-10 p-5 flex items-center justify-between">
                  <span
                    className="px-2.5 py-1 bg-black/80 backdrop-blur-md border border-white/15 font-mono-tech text-[10px] uppercase tracking-wider"
                    style={{ color: FEATURES[activeFeatureIdx].color }}
                  >
                    {FEATURES[activeFeatureIdx].overlayTag}
                  </span>
                  <span className="font-mono-tech text-[10px] text-neutral-400">
                    {FEATURES[activeFeatureIdx].num} / 06
                  </span>
                </div>

                <div className="relative z-10 p-6">
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5">
                    {FEATURES[activeFeatureIdx].stack}
                  </div>
                  <div className="font-syne text-2xl font-bold text-[#F2EFE9] mb-2">
                    {FEATURES[activeFeatureIdx].name}
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                    {FEATURES[activeFeatureIdx].desc}
                  </p>
                </div>
              </div>
            </SpotlightGrid>
          </div>
        </div>

        {/* PART 2: SCROLL-DRIVEN REALISTIC ARCHITECTURE */}
        <div id="how-total-works">
          <div className="max-w-3xl mb-14">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF3B30] block mb-3">
              End-to-End Pipeline
            </span>
            <h2 className="font-syne text-3xl sm:text-5xl font-bold tracking-tight text-[#F2EFE9] mb-4">
              How the total system works as you scroll.
            </h2>
            <p className="text-neutral-400 text-base leading-relaxed">
              Watch how a moment in your game travels through Groq, safety checks, ElevenLabs
              emotional voice, and straight into your live OBS stream.
            </p>
          </div>

          <div ref={pipelineRef} className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* LEFT: STICKY REALISTIC 3D-DEPTH STAGE */}
            <div className="lg:col-span-7 lg:sticky lg:top-24">
              <SpotlightGrid>
                <RealisticStageCanvas activeIndex={activeIndex} lineScale={lineScale} />
              </SpotlightGrid>
            </div>

            {/* RIGHT: SCROLLING CHAPTERS */}
            <div className="lg:col-span-5 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {PIPELINE_STEPS.map((step, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      playClickSfx(audioOn);
                      setActiveIndex(idx);
                    }}
                    className={`w-full text-left py-12 sm:py-16 transition-all duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-35 hover:opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className="font-mono-tech text-xs font-semibold"
                        style={{ color: isActive ? step.color : '#737373' }}
                      >
                        STAGE {step.num}
                      </span>
                      <span className="font-mono-tech text-[10px] uppercase tracking-widest text-neutral-500">
                        {step.short}
                      </span>
                    </div>
                    <h3 className="font-syne text-2xl sm:text-3xl font-bold text-[#F2EFE9] mb-2.5 leading-tight">
                      {step.title}
                    </h3>
                    <p className="text-sm text-neutral-400 leading-relaxed">{step.summary}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
