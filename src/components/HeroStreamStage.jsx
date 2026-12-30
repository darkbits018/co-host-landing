import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MicOff, Smartphone, Volume2, VolumeX, ArrowDown, Sparkles } from 'lucide-react';
import CoHostStageVisual from './CoHostStageVisual';
import StudioShader3D from './three/StudioShader3D';
import SpotlightGrid from './SpotlightGrid';
import { playClickSfx, playConfirmSfx, playMuteSfx } from '../utils/soundFx';
import {
  getBestNaturalVoice,
  speakWithEmotion,
  stopSpeaking,
  generateCoHostReply,
} from '../utils/voiceEngine';

const SIMPLE_DEMOS = [
  {
    id: 'hype',
    phoneAction: 'Hype up that clutch win!',
    mood: 'excited',
    moodLabel: 'HYPED · HIGH ENERGY',
    muted: false,
    aiLine:
      'HOLD ON—did you see that dodge?! Not a single word on the mic and they just styled on the whole boss fight!',
    viewerUser: 'mira_gg',
    viewerMsg: 'INSANE CLUTCH!! W CO-HOST',
  },
  {
    id: 'roast',
    phoneAction: 'Tease chat for backseating',
    mood: 'sarcastic',
    moodLabel: 'PLAYFUL · SARCASTIC',
    muted: false,
    aiLine:
      'Oh, suddenly everyone in chat is an esports coach? Relax, we didn’t need your backseat advice—watch and learn.',
    viewerUser: 'kuro_fps',
    viewerMsg: 'LMAO caught in 4k by an AI',
  },
  {
    id: 'water',
    phoneAction: 'Cover for me, grabbing water',
    mood: 'happy',
    moodLabel: 'FRIENDLY · CONVERSATIONAL',
    muted: false,
    aiLine:
      'Alright chat, streamer’s stepping away for water! Spam hydration checks while I keep you guys entertained.',
    viewerUser: 'alex_plays',
    viewerMsg: 'stay hydrated!! love this co-host',
  },
  {
    id: 'mute',
    phoneAction: 'Mute AI right now',
    mood: 'muted',
    moodLabel: 'MUTED · INSTANT SILENCE',
    muted: true,
    aiLine: '(Co-host silenced immediately. Your stream is completely quiet.)',
    viewerUser: 'pixel_oat',
    viewerMsg: 'quiet focus mode',
  },
];

export default function HeroStreamStage({ onOpenWaitlist, audioOn, setAudioOn }) {
  const [selected, setSelected] = useState(SIMPLE_DEMOS[0]);
  const [isSpeaking, setIsSpeaking] = useState(true);
  const [customText, setCustomText] = useState('');
  const [voiceName, setVoiceName] = useState('Browser Neural Voice');
  const cancelSpeechRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const updateVoiceLabel = () => {
      const best = getBestNaturalVoice();
      if (best) setVoiceName(best.name.replace('Microsoft ', '').replace(' Online (Natural)', ' (Neural)'));
    };
    updateVoiceLabel();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', updateVoiceLabel);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', updateVoiceLabel);
      };
    }
  }, []);

  const triggerSpeech = (text, mood, muted, forceAudio = audioOn) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    cancelSpeechRef.current?.();

    if (muted) {
      setIsSpeaking(false);
      stopSpeaking();
      return;
    }

    if (forceAudio) {
      cancelSpeechRef.current = speakWithEmotion(text, mood, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    } else {
      setIsSpeaking(true);
      timerRef.current = setTimeout(() => setIsSpeaking(false), 3600);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => setIsSpeaking(false), 3200);
    return () => {
      clearTimeout(t);
      cancelSpeechRef.current?.();
      stopSpeaking();
    };
  }, []);

  const handleSelect = (demo) => {
    if (demo.muted) {
      playMuteSfx(audioOn);
    } else {
      playClickSfx(audioOn);
    }
    setSelected(demo);
    triggerSpeech(demo.aiLine, demo.mood, demo.muted);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const val = customText.trim();
    if (!val) return;
    playConfirmSfx(audioOn);
    setCustomText('');

    const reply = generateCoHostReply(val);
    const customDemo = {
      id: 'custom',
      phoneAction: val,
      mood: reply.mood,
      moodLabel: `${reply.mood.toUpperCase()} · CUSTOM CUE`,
      muted: false,
      aiLine: reply.aiLine,
      viewerUser: reply.chatUser,
      viewerMsg: reply.chatMsg,
    };
    setSelected(customDemo);
    triggerSpeech(customDemo.aiLine, customDemo.mood, false);
  };

  const toggleAudio = () => {
    const next = !audioOn;
    setAudioOn(next);
    if (next) {
      playConfirmSfx(true);
      if (!selected.muted) {
        triggerSpeech(selected.aiLine, selected.mood, false, true);
      }
    } else {
      cancelSpeechRef.current?.();
      stopSpeaking();
      setIsSpeaking(false);
    }
  };

  return (
    <section className="relative min-h-screen pt-24 pb-20 px-4 sm:px-6 bg-[#050507] overflow-hidden flex flex-col justify-center">
      <div className="absolute inset-0 z-0 opacity-45 pointer-events-none">
        <StudioShader3D stageIndex={selected.muted ? 4 : 0} isSpeaking={isSpeaking && !selected.muted} />
      </div>

      {/* Studio Spotlight */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[480px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,59,48,0.12),rgba(0,229,176,0.06)_45%,transparent_72%)] blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto w-full">
        {/* 1. CRYSTAL-CLEAR HEADLINE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="text-center max-w-4xl mx-auto mb-12 sm:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.03] mb-6">
            <MicOff className="w-3.5 h-3.5 text-[#FF3B30]" />
            <span className="font-mono-tech text-[11px] uppercase tracking-widest text-neutral-300">
              For gamers who stream without a microphone
            </span>
          </div>

          <h1 className="font-syne text-5xl sm:text-7xl lg:text-[82px] font-extrabold tracking-[-0.035em] leading-[0.96] text-[#F2EFE9]">
            Stream without talking.
            <span className="block font-serif-display italic font-normal text-neutral-300 mt-1">
              An AI avatar hosts <span className="text-[#FF3B30]">for you.</span>
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            You play silently. A 3D character on your stream watches your game, talks out loud to
            your viewers, and takes secret instructions from your phone.
          </p>
        </motion.div>

        {/* 2. ONE SIMPLE INTERACTIVE DEMO */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.1 }}
          className="shadow-[0_40px_120px_rgba(0,0,0,0.85)]"
        >
          <SpotlightGrid>
            <div className="grid lg:grid-cols-12 gap-px">
              {/* LEFT (5 cols): STEP 1 — YOU TAP ON YOUR PHONE */}
              <div className="lg:col-span-5 bg-[#08090D] p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[#FFB800] font-mono-tech text-[11px] uppercase tracking-widest mb-2">
                    <Smartphone className="w-4 h-4" />
                    Step 1 · You (On Your Phone)
                  </div>
                  <h2 className="font-space text-xl font-bold text-[#F2EFE9] mb-2">
                    Secretly tell your AI what to do
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-400 mb-5">
                    Viewers never see this screen. Tap an instruction or type your own cue:
                  </p>

                  <div className="space-y-2 mb-4">
                    {SIMPLE_DEMOS.map((demo) => {
                      const active = selected.id === demo.id;
                      return (
                        <button
                          key={demo.id}
                          onClick={() => handleSelect(demo)}
                          className={`w-full text-left px-4 py-3 border transition-all text-sm font-medium ${
                            active
                              ? 'bg-white/[0.08] border-[#FFB800] text-white'
                              : 'bg-[#050507] border-white/[0.08] text-neutral-400 hover:text-white hover:border-white/25'
                          }`}
                        >
                          “{demo.phoneAction}”
                        </button>
                      );
                    })}
                  </div>

                  <form onSubmit={handleCustomSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder="Try: 'roast chat' or 'grabbing water'..."
                      className="flex-1 px-3.5 py-2.5 bg-[#050507] border border-white/15 text-xs sm:text-sm text-white placeholder:text-neutral-600 outline-none focus:border-white/45"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 bg-[#F2EFE9] text-[#050507] text-xs font-semibold hover:bg-white transition-colors"
                    >
                      Send
                    </button>
                  </form>
                </div>

                <div className="mt-6 pt-5 border-t border-white/[0.08] flex items-center justify-between gap-4">
                  <button
                    onClick={onOpenWaitlist}
                    className="px-5 py-3 bg-[#FF3B30] hover:bg-[#e53228] text-white text-xs font-mono-tech uppercase tracking-wider font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Join Waitlist
                  </button>
                  <a
                    href="#how-it-works"
                    className="text-xs font-mono-tech text-neutral-400 hover:text-white inline-flex items-center gap-1"
                  >
                    Full breakdown
                    <ArrowDown className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* RIGHT (7 cols): STEP 2 — WHAT VIEWERS SEE & HEAR */}
              <div className="lg:col-span-7 bg-[#06070A] p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        selected.muted ? 'bg-neutral-500' : 'bg-[#00E5B0] animate-pulse'
                      }`}
                    />
                    <span className="font-mono-tech text-[11px] uppercase tracking-widest text-neutral-300">
                      Step 2 · Live on Twitch / YouTube
                    </span>
                  </div>

                  <button
                    onClick={toggleAudio}
                    className={`px-3 py-1.5 border text-[11px] font-mono-tech uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors ${
                      audioOn
                        ? 'border-[#00E5B0] text-[#00E5B0] bg-[#00E5B0]/10'
                        : 'border-white/15 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {audioOn ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                    {audioOn ? 'Voice + SFX On' : 'Hear Co-Host Voice'}
                  </button>
                </div>

                {/* Realistic 3D VTuber + Live Gameplay Stream Stage */}
                <div className="h-[265px] sm:h-[310px] w-full relative">
                  <CoHostStageVisual
                    mood={selected.mood}
                    isSpeaking={isSpeaking}
                    isMuted={selected.muted}
                  />
                </div>

                {/* Spoken Line + Emotion Status + Viewer Chat */}
                <div className="space-y-3 mt-2">
                  <div className="p-4 border border-white/15 bg-[#0A0B10]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#00E5B0]">
                        {selected.moodLabel}
                      </span>
                      <span className="font-mono-tech text-[10px] text-neutral-500">
                        {audioOn
                          ? `Browser preview (${voiceName}) · Full app uses ElevenLabs emotional voice`
                          : 'Full app speaks via ElevenLabs · Click above for browser preview'}
                      </span>
                    </div>
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={selected.aiLine}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="font-serif-display italic text-2xl sm:text-[28px] text-[#F2EFE9] leading-snug"
                      >
                        “{selected.aiLine}”
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  <div className="px-4 py-2.5 border border-white/[0.08] bg-black/50 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono-tech text-[10px] text-neutral-500 mr-2">
                        CHAT:
                      </span>
                      <span className="text-sky-400 font-semibold mr-1.5">
                        {selected.viewerUser}:
                      </span>
                      <span className="text-neutral-300">{selected.viewerMsg}</span>
                    </div>
                    <span className="font-mono-tech text-[10px] text-neutral-500 hidden sm:inline">
                      YOUR MIC: OFF
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </SpotlightGrid>
        </motion.div>
      </div>
    </section>
  );
}
