import React, { useRef, useState } from 'react';
import { MicOff, Radio, MessageCircleOff, Sparkles, MoveHorizontal } from 'lucide-react';

export default function DeadAirCompare() {
  const [splitPct, setSplitPct] = useState(50);
  const trackRef = useRef(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(8, Math.min(92, raw)));
  };

  return (
    <section className="py-24 sm:py-32 px-4 sm:px-6 border-t border-white/[0.08] bg-[#050507]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FFB800] block mb-3">
              Why It Matters
            </span>
            <h2 className="font-syne text-3xl sm:text-5xl font-bold tracking-tight text-[#F2EFE9]">
              Silent streams lose viewers fast.
            </h2>
            <p className="text-neutral-400 text-base mt-3">
              Drag the slider to compare streaming with your mic off alone vs. with your AI co-host.
            </p>
          </div>

          <div className="inline-flex items-center border border-white/15 divide-x divide-white/15 self-start">
            {[
              { label: 'Without AI', val: 88 },
              { label: 'Split', val: 50 },
              { label: 'With Co-Host', val: 12 },
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => setSplitPct(p.val)}
                className="px-4 py-2 text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 hover:bg-white/[0.06] hover:text-white transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={trackRef}
          onPointerDown={(e) => {
            draggingRef.current = true;
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) updateFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerLeave={() => {
            draggingRef.current = false;
          }}
          className="relative h-[430px] sm:h-[470px] border border-white/15 overflow-hidden select-none cursor-ew-resize bg-[#050507]"
        >
          {/* RIGHT LAYER: WITH AI CO-HOST (clipped to right of slider, zero overlap) */}
          <div
            className="absolute inset-0 z-10 p-6 sm:p-12 flex flex-col justify-between overflow-hidden bg-[#07090E]"
            style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
          >
            <img
              src="/images/gameplay-boss.jpg"
              alt="Live gameplay with Co-Host active"
              className="absolute inset-0 w-full h-full object-cover opacity-55 brightness-95"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/55 to-[#050507]/70" />

            <div className="relative z-10 flex items-center justify-end">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-black/80 backdrop-blur-md border border-[#00E5B0]/40 font-mono-tech text-xs text-[#00E5B0]">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                YOUR MIC: OFF · AI CO-HOST: TALKING
              </span>
            </div>

            <div className="relative z-10 grid md:grid-cols-12 gap-6 items-end">
              <div className="md:col-span-6 hidden md:block" />
              <div className="md:col-span-6 space-y-4">
                <div className="flex items-end gap-4">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 border border-[#00E5B0]/60 overflow-hidden bg-black hidden sm:block">
                    <img
                      src="/images/cohost-vtuber.jpg"
                      alt="VTuber avatar in stream corner"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#FFB800]">
                      Co-Host Speaking Live
                    </div>
                    <p className="font-serif-display italic text-xl sm:text-2xl text-[#F2EFE9] leading-snug">
                      “Streamer’s playing quiet tonight, so I’m on commentary—did you see that dodge?!”
                    </p>
                  </div>
                </div>

                <div className="bg-black/80 backdrop-blur-md border border-white/15 p-3.5 space-y-1.5 text-xs">
                  <div className="text-[#00E5B0] font-mono-tech text-[10px] tracking-widest">
                    ACTIVE CHAT
                  </div>
                  <div>
                    <span className="text-sky-400 font-semibold mr-1.5">kuro_fps:</span>
                    <span className="text-neutral-200">lol this AI has better timing than me</span>
                  </div>
                  <div>
                    <span className="text-rose-400 font-semibold mr-1.5">mira_gg:</span>
                    <span className="text-neutral-200">staying for the boss clear!</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-end gap-2 text-xs text-neutral-300 font-mono-tech">
              <Sparkles className="w-3.5 h-3.5 text-[#00E5B0]" />
              Lively stream · Zero talking required from you
            </div>
          </div>

          {/* LEFT LAYER: WITHOUT AI (clipped cleanly to left of slider) */}
          <div
            className="absolute inset-0 z-20 p-6 sm:p-12 flex flex-col justify-between overflow-hidden bg-[#050507]"
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          >
            <img
              src="/images/gameplay-boss.jpg"
              alt="Silent gameplay without Co-Host"
              className="absolute inset-0 w-full h-full object-cover opacity-20 grayscale brightness-50"
            />
            <div className="absolute inset-0 bg-[#050507]/75" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-black/80 border border-white/15 font-mono-tech text-xs text-neutral-400">
                <MicOff className="w-3.5 h-3.5 text-[#FF3B30]" />
                YOUR MIC: OFF · NO CO-HOST
              </span>
            </div>

            <div className="relative z-10 max-w-md space-y-4">
              <div className="text-[11px] font-mono-tech uppercase tracking-widest text-neutral-500">
                Dead Air
              </div>
              <p className="font-syne text-2xl sm:text-4xl font-bold text-neutral-300 leading-tight">
                Just quiet gameplay. New viewers click in, hear silence, and leave in 15 seconds.
              </p>
              <div className="h-6 flex items-center">
                <div className="w-full h-px bg-neutral-700" />
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-2 text-xs text-neutral-500 font-mono-tech">
              <MessageCircleOff className="w-3.5 h-3.5" />
              Chat: “hello? anyone here?”
            </div>
          </div>

          {/* Slider Divider Line + Handle */}
          <div
            className="absolute top-0 bottom-0 z-30 w-px bg-[#FF3B30] pointer-events-none flex items-center justify-center"
            style={{ left: `${splitPct}%` }}
          >
            <div className="w-10 h-10 rounded-full bg-[#F2EFE9] text-[#050507] shadow-[0_0_30px_rgba(0,0,0,0.9)] flex items-center justify-center border border-[#FF3B30] shrink-0">
              <MoveHorizontal className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
