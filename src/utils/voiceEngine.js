let cachedVoices = [];
let activeUtteranceToken = 0;

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length) cachedVoices = voices;
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

/**
 * Picks the most human-sounding English voice available in the user's browser/OS.
 * Prioritizes Edge/Chrome "Online (Natural)" neural voices, then Google voices, then OS defaults.
 */
export function getBestNaturalVoice() {
  const voices = loadVoices();
  if (!voices.length) return null;

  const enVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
  const pool = enVoices.length ? enVoices : voices;

  const scoreVoice = (v) => {
    const name = v.name.toLowerCase();
    let score = 0;
    if (name.includes('natural')) score += 100;
    if (name.includes('online')) score += 45;
    if (name.includes('aria') || name.includes('jenny') || name.includes('ava') || name.includes('andrew')) score += 35;
    if (name.includes('google us english') || name.includes('google uk english')) score += 30;
    if (name.includes('neural')) score += 25;
    if (name.includes('samantha') || name.includes('daniel') || name.includes('karen')) score += 15;
    if (name.includes('zira') || name.includes('david')) score -= 20; // older robotic SAPI voices
    return score;
  };

  return [...pool].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null;
}

const MOOD_PROSODY = {
  excited: { baseRate: 1.12, basePitch: 1.15, exclaimPitchBoost: 0.1, pauseMs: 70 },
  happy: { baseRate: 1.05, basePitch: 1.08, exclaimPitchBoost: 0.06, pauseMs: 110 },
  sarcastic: { baseRate: 0.96, basePitch: 0.95, exclaimPitchBoost: -0.04, pauseMs: 145 },
  calm: { baseRate: 0.91, basePitch: 0.97, exclaimPitchBoost: 0.02, pauseMs: 170 },
};

/**
 * Splits a response into natural spoken clauses and speaks them sequentially
 * with subtle emotional pitch/rate shifts so it sounds conversational, not flat.
 */
export function speakWithEmotion(text, mood = 'happy', { onStart, onEnd } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStart?.();
    const fallback = setTimeout(() => onEnd?.(), 3200);
    return () => clearTimeout(fallback);
  }

  window.speechSynthesis.cancel();
  activeUtteranceToken += 1;
  const token = activeUtteranceToken;

  const cleanText = text.replace(/^\[.*?\]\s*/, '').trim();
  if (!cleanText) {
    onEnd?.();
    return () => {};
  }

  // Break into natural conversational chunks at punctuation boundaries
  const rawChunks = cleanText
    .split(/(?<=[.!?—])\s+/)
    .map((c) => c.trim())
    .filter(Boolean);

  const chunks = rawChunks.length ? rawChunks : [cleanText];
  const profile = MOOD_PROSODY[mood] || MOOD_PROSODY.happy;
  const voice = getBestNaturalVoice();

  onStart?.();

  let index = 0;
  let timeoutId = null;

  const speakNext = () => {
    if (token !== activeUtteranceToken) return;
    if (index >= chunks.length) {
      onEnd?.();
      return;
    }

    const chunk = chunks[index];
    const isExclaim = chunk.endsWith('!');
    const isQuestion = chunk.endsWith('?');

    const utter = new SpeechSynthesisUtterance(chunk);
    if (voice) utter.voice = voice;

    utter.rate = Math.min(1.28, Math.max(0.82, profile.baseRate + (isExclaim ? 0.05 : 0)));
    utter.pitch = Math.min(
      1.35,
      Math.max(
        0.78,
        profile.basePitch +
          (isExclaim ? profile.exclaimPitchBoost : 0) +
          (isQuestion ? 0.06 : 0)
      )
    );
    utter.volume = 0.95;

    utter.onend = () => {
      if (token !== activeUtteranceToken) return;
      index += 1;
      timeoutId = setTimeout(speakNext, profile.pauseMs);
    };

    utter.onerror = () => {
      if (token !== activeUtteranceToken) return;
      onEnd?.();
    };

    window.speechSynthesis.speak(utter);
  };

  speakNext();

  return () => {
    activeUtteranceToken += 1;
    if (timeoutId) clearTimeout(timeoutId);
    window.speechSynthesis.cancel();
  };
}

export function stopSpeaking() {
  activeUtteranceToken += 1;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Generates natural, gamer-native co-host banter for custom phone prompts
 * instead of stiff robotic templates.
 */
export function generateCoHostReply(input) {
  const q = input.toLowerCase();

  if (q.includes('water') || q.includes('brb') || q.includes('afk') || q.includes('break')) {
    return {
      mood: 'happy',
      aiLine:
        'Yo chat, they’re grabbing water real quick—don’t go anywhere, I’m holding down the fort. Drop a hydration check!',
      chatUser: 'alex_plays',
      chatMsg: 'stay hydrated!! W co-host keeping us company',
    };
  }

  if (q.includes('roast') || q.includes('tease') || q.includes('troll') || q.includes('chat')) {
    return {
      mood: 'sarcastic',
      aiLine:
        'Oh, so chat thinks they could play better? Half of you backseat from bronze lobbies. Let’s see you dodge that.',
      chatUser: 'kuro_fps',
      chatMsg: 'BRO DID NOT HAVE TO COOK US LIKE THAT',
    };
  }

  if (q.includes('hype') || q.includes('clutch') || q.includes('win') || q.includes('boss')) {
    return {
      mood: 'excited',
      aiLine:
        'HOLD ON—did you actually just pull that off?! Zero mic, pure instinct, and the boss didn’t even stand a chance!',
      chatUser: 'mira_gg',
      chatMsg: 'CLIP THAT RIGHT NOW',
    };
  }

  if (q.includes('chill') || q.includes('calm') || q.includes('sleep') || q.includes('lofi')) {
    return {
      mood: 'calm',
      aiLine:
        'Late-night mode activated. Grab a snack, lean back, and enjoy the gameplay—we’re keeping things real cozy tonight.',
      chatUser: 'pixel_oat',
      chatMsg: 'immaculate midnight vibes',
    };
  }

  return {
    mood: 'happy',
    aiLine: `Wait, you’re really making me bring up "${input}" live on stream? Alright chat, hear us out on this one...`,
    chatUser: 'sam_99',
    chatMsg: 'haha wait why did that sound so natural',
  };
}
