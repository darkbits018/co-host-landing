import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle2, Radio, Sparkles } from 'lucide-react';

export default function WaitlistModal({ isOpen, onClose, variant = 'broadcast' }) {
  const [email, setEmail] = useState('');
  const [platform, setPlatform] = useState('Twitch');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setEmail('');
    onClose();
  };

  const isEditorial = variant === 'editorial';
  const isLounge = variant === 'lounge';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={resetAndClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md p-7 shadow-2xl border ${
              isEditorial
                ? 'bg-[#F5F4F0] text-[#0A0A0B] border-[#0A0A0B]/20 rounded-none'
                : isLounge
                  ? 'bg-[#0D121F]/95 text-slate-100 border-sky-400/20 rounded-2xl'
                  : 'bg-[#121418] text-[#F2EFE9] border-white/15 rounded-xl'
            }`}
          >
            <button
              onClick={resetAndClose}
              aria-label="Close modal"
              className={`absolute top-4 right-4 p-2 transition-colors ${
                isEditorial
                  ? 'text-neutral-600 hover:text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <X className="w-5 h-5" />
            </button>

            {!submitted ? (
              <>
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-tech uppercase tracking-wider ${
                      isEditorial
                        ? 'bg-[#FF2E4C] text-white'
                        : isLounge
                          ? 'bg-sky-400/15 text-sky-300 rounded-full border border-sky-400/30'
                          : 'bg-[#FF3B30]/15 text-[#FF3B30] rounded border border-[#FF3B30]/30'
                    }`}
                  >
                    <Radio className="w-3 h-3 animate-pulse" />
                    Prototype Tester Access
                  </span>
                </div>

                <h3 className="text-2xl font-bold tracking-tight mb-2 font-space">
                  Test Silent Stream Co-Host
                </h3>
                <p
                  className={`text-sm leading-relaxed mb-6 ${
                    isEditorial ? 'text-neutral-600' : 'text-neutral-400'
                  }`}
                >
                  We’re testing the local FastAPI + VSeeFace + Expo mobile console prototype with early creators. Drop your contact for the next build.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono-tech uppercase tracking-wider mb-1.5 opacity-75">
                      Email or Discord Handle
                    </label>
                    <input
                      type="text"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="streamer@example.com or @handle"
                      className={`w-full px-3.5 py-2.5 text-sm outline-none border transition-colors ${
                        isEditorial
                          ? 'bg-white border-neutral-300 focus:border-black text-black'
                          : 'bg-black/40 border-white/15 focus:border-white/50 text-white rounded-lg'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono-tech uppercase tracking-wider mb-1.5 opacity-75">
                      Primary Platform
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Twitch', 'YouTube', 'Both'].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setPlatform(item)}
                          className={`py-2 text-xs font-semibold border transition-all ${
                            platform === item
                              ? isEditorial
                                ? 'bg-[#0A0A0B] text-white border-[#0A0A0B]'
                                : isLounge
                                  ? 'bg-sky-400/20 text-sky-200 border-sky-400 rounded-lg'
                                  : 'bg-[#FF3B30] text-white border-[#FF3B30] rounded'
                              : isEditorial
                                ? 'bg-transparent border-neutral-300 text-neutral-700'
                                : 'bg-white/5 border-white/10 text-neutral-400 rounded-lg hover:bg-white/10'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`w-full py-3 mt-2 font-semibold text-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.98] ${
                      isEditorial
                        ? 'bg-[#FF2E4C] text-white hover:bg-[#e02440]'
                        : isLounge
                          ? 'bg-sky-400 text-slate-950 rounded-lg hover:bg-sky-300'
                          : 'bg-[#F2EFE9] text-[#0B0C0E] rounded hover:bg-white'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    Request Prototype Invite
                  </button>
                </form>
              </>
            ) : (
              <div className="py-6 text-center">
                <CheckCircle2
                  className={`w-12 h-12 mx-auto mb-3 ${
                    isEditorial
                      ? 'text-[#FF2E4C]'
                      : isLounge
                        ? 'text-emerald-400'
                        : 'text-[#FFB800]'
                  }`}
                />
                <h4 className="text-xl font-bold mb-2 font-space">You’re on the prototype list</h4>
                <p
                  className={`text-sm mb-6 ${
                    isEditorial ? 'text-neutral-600' : 'text-neutral-400'
                  }`}
                >
                  Saved for <span className="font-semibold">{email}</span> ({platform}). This is a local prototype preview—ready to hook up to your backend or form endpoint.
                </p>
                <button
                  onClick={resetAndClose}
                  className={`px-6 py-2.5 text-sm font-semibold ${
                    isEditorial
                      ? 'bg-[#0A0A0B] text-white'
                      : 'bg-white/10 text-white rounded-lg hover:bg-white/20'
                  }`}
                >
                  Back to Page
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
