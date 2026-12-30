import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import StudioShader3D from './three/StudioShader3D';

const MOOD_STAGE_MAP = {
  happy: 0,
  excited: 1,
  calm: 2,
  sarcastic: 3,
  muted: 4,
};

const MOOD_GLOW = {
  happy: 'rgba(0, 229, 176, 0.32)',
  excited: 'rgba(255, 184, 0, 0.38)',
  sarcastic: 'rgba(244, 114, 182, 0.34)',
  calm: 'rgba(56, 189, 248, 0.32)',
  muted: 'rgba(100, 116, 139, 0.15)',
};

export default function CoHostStageVisual({
  mood = 'happy',
  isSpeaking = false,
  isMuted = false,
}) {
  const frameRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const springX = useSpring(mx, { stiffness: 140, damping: 20 });
  const springY = useSpring(my, { stiffness: 140, damping: 20 });

  const rotateY = useTransform(springX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [6, -6]);
  const bgX = useTransform(springX, [-0.5, 0.5], [10, -10]);
  const bgY = useTransform(springY, [-0.5, 0.5], [8, -8]);

  const handlePointerMove = (e) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const stageIdx = isMuted ? 4 : (MOOD_STAGE_MAP[mood] ?? 0);
  const glowColor = isMuted ? MOOD_GLOW.muted : (MOOD_GLOW[mood] || MOOD_GLOW.happy);

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 900 }}
      className="relative w-full h-full overflow-hidden bg-[#050507] border border-white/10"
    >
      {/* Layer 1: Live AAA Gameplay Environment in Depth */}
      <motion.img
        src="/images/gameplay-boss.jpg"
        alt="Live gameplay backdrop"
        style={{ x: bgX, y: bgY, scale: 1.08 }}
        className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
          isMuted ? 'opacity-25 grayscale' : 'opacity-45'
        }`}
      />

      {/* Layer 2: WebGL GLSL Audio-Reactive Shader Tint */}
      <div className="absolute inset-0 mix-blend-screen opacity-65 pointer-events-none">
        <StudioShader3D stageIndex={stageIdx} isSpeaking={isSpeaking && !isMuted} />
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-[#050507]/70 pointer-events-none" />

      {/* Layer 3: 3D-Tilting Realistic VTuber Co-Host Character */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative z-10 w-full h-full flex items-end justify-center pointer-events-none"
      >
        {/* Dynamic studio rim glow behind character */}
        <motion.div
          animate={{
            opacity: isSpeaking && !isMuted ? [0.55, 0.95, 0.65] : 0.4,
            scale: isSpeaking && !isMuted ? [0.98, 1.05, 0.99] : 1,
          }}
          transition={{ duration: 0.7, repeat: Infinity, repeatType: 'reverse' }}
          className="absolute bottom-4 w-56 h-56 rounded-full blur-3xl"
          style={{ backgroundColor: glowColor }}
        />

        <motion.img
          src="/images/cohost-vtuber.jpg"
          alt="3D AI Co-Host Avatar"
          animate={
            isMuted
              ? { y: 4, scale: 0.98 }
              : isSpeaking
                ? { y: [0, -3, 0], scale: [1, 1.015, 1] }
                : { y: [0, -2, 0] }
          }
          transition={{
            duration: isSpeaking ? 0.55 : 3.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className={`relative h-[94%] w-auto object-contain rounded-t-2xl transition-all duration-500 ${
            isMuted ? 'grayscale brightness-50' : 'brightness-105 contrast-105'
          }`}
          style={{
            maskImage: 'radial-gradient(ellipse 76% 84% at 50% 48%, black 55%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 76% 84% at 50% 48%, black 55%, transparent 100%)',
          }}
        />
      </motion.div>

      {/* Live Audio Waveform Bar Floating on Stream Corner */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <span className="px-2 py-1 bg-black/75 backdrop-blur-md border border-white/15 font-mono-tech text-[9px] tracking-widest text-neutral-300">
          {isMuted ? 'CO-HOST: MUTED' : 'VSEEFACE 3D AVATAR · LIVE'}
        </span>

        <div className="flex items-end gap-0.5 h-4 px-2 py-1 bg-black/75 backdrop-blur-md border border-white/15">
          {Array.from({ length: 10 }).map((_, idx) => (
            <motion.span
              key={idx}
              className="w-0.5 bg-[#00E5B0]"
              animate={
                isSpeaking && !isMuted
                  ? { height: ['20%', `${45 + ((idx * 19) % 55)}%`, '25%'] }
                  : { height: '20%' }
              }
              transition={{
                duration: 0.4,
                repeat: Infinity,
                repeatType: 'reverse',
                delay: idx * 0.04,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
