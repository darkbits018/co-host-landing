export const PRODUCT_INFO = {
  name: 'Silent Stream AI Co-Host',
  shortName: 'CO-HOST',
  stage: 'PROTOTYPE v0.1',
  tagline: 'An AI that hosts your stream so you don’t have to talk.',
  subheadline:
    'A dual-channel AI co-host that watches your gameplay, banters with live chat, speaks through VoiceMeeter, and drives a 3D VRM avatar—steered silently from your phone.',
  stats: [
    { label: 'Vision Interval', value: '15s', detail: 'Gemini 2.5 Flash screen capture' },
    { label: 'OSC Port', value: ':39539', detail: 'VMC protocol to VSeeFace' },
    { label: 'TTS Fallback', value: '4 Engines', detail: 'Edge · ElevenLabs · Google · Local' },
    { label: 'Memory Window', value: '100 Msgs', detail: 'TinyDB + auto fact extraction' },
  ],
};

export const PIPELINE_STAGES = [
  {
    id: 'vision',
    step: '01',
    title: 'Stream Vision',
    tech: 'Gemini 2.5 Flash · 1280×720',
    summary:
      'Samples compressed frames from your primary monitor every 15 seconds so the co-host knows when you’re exploring a cave or fighting a boss.',
    telemetry: 'StreamVisionInput -> update_context()',
  },
  {
    id: 'brain',
    step: '02',
    title: 'Dual-Persona Brain',
    tech: 'Groq · Llama 3 · TinyDB Memory',
    summary:
      'Switches seamlessly between On-Air Co-Host banter and Off-Air Companion mode, remembering up to 100 messages plus extracted streamer facts.',
    telemetry: 'LLMClient -> [EMO: mood, int: 1-10]',
  },
  {
    id: 'voice',
    step: '03',
    title: 'Voice & Audio Bridge',
    tech: 'ElevenLabs · Edge · Google · VoiceMeeter',
    summary:
      'Generates expressive speech in Energetic, Friendly, or Calm profiles and routes directly into VoiceMeeter virtual inputs for zero-fuss OBS mixing.',
    telemetry: 'VoiceOutputManager -> VAIO / WAV',
  },
  {
    id: 'avatar',
    step: '04',
    title: '3D VRM Actuation',
    tech: 'VSeeFace · VMC / OSC :39539',
    summary:
      'Translates emotion tags and audio amplitude into real-time facial blendshapes (Joy, Angry, Sorrow, Fun), head motion, idle breathing, and lip-sync.',
    telemetry: 'VTuberBridge -> /VMC/Ext/Blend/Val',
  },
];

export const DIRECTOR_SCENARIOS = [
  {
    id: 'go-live',
    command: 'GO LIVE',
    channel: '#control',
    label: 'Go On-Air',
    directorNote: 'Flips from private Companion mode to live Stream Co-Host.',
    visionContext: 'Boss fight phase 2 · HP critical',
    aiSpeech:
      'Okay chat, no mic needed—watch this dodge roll, we are literally one hit away from glory!',
    emotion: 'EXCITED · int 8',
    vrmBlend: 'Fun + Joy (0.72)',
    audible: true,
  },
  {
    id: 'sarcastic',
    command: 'Tease chat about that miss, stay playful',
    channel: '#semi',
    label: 'Steer Tone (#semi)',
    directorNote: 'Whispered directive rephrased in persona—never echoed verbatim.',
    visionContext: 'Missed sniper shot on rooftop',
    aiSpeech:
      'Wait, that wasn’t a miss—that was a tactical warning shot. Chat, stop spamming LUL, it’s called zoning.',
    emotion: 'HAPPY · int 6',
    vrmBlend: 'Joy (0.54)',
    audible: true,
  },
  {
    id: 'private',
    command: 'What did we decide for tomorrow’s stream?',
    channel: '#private',
    label: 'Private Console (#private)',
    directorNote: 'Text-only off-air reply. Zero audio leaks onto stream.',
    visionContext: 'Off-Air · Companion Mode',
    aiSpeech:
      'You mentioned testing Elden Ring co-op with the calmer voice profile around 8 PM.',
    emotion: 'CALM · int 3',
    vrmBlend: 'Idle / Silent',
    audible: false,
  },
  {
    id: 'killswitch',
    command: '/mute · KILLSWITCH',
    channel: '#emergency',
    label: 'Emergency Killswitch',
    directorNote: 'Instantly silences TTS, pauses queues, and resets avatar to idle.',
    visionContext: 'Safety override engaged',
    aiSpeech: '[OUTPUT MUTED — Global pause & safety guardrails active]',
    emotion: 'NEUTRAL · int 1',
    vrmBlend: 'Reset to Idle',
    audible: false,
  },
];

export const SAFETY_AND_STACK = [
  {
    title: 'Dual-Channel Privacy',
    detail:
      '#private stays strictly text-only in your mobile console; #semi speaks aloud to your stream; long-press pushes any line to your OBS overlay.',
  },
  {
    title: 'Safety Guardrails & Rate Limits',
    detail:
      'Built-in profanity and topic filters, similarity-based repetition blocking, per-type cooldowns, and one-tap emergency Killswitch.',
  },
  {
    title: 'Twitch & YouTube Native Listeners',
    detail:
      'Reads Twitch IRC via twitchio and YouTube Live Chat via pytchat concurrently on a non-blocking Python 3.12 FastAPI + asyncio loop.',
  },
  {
    title: 'Mobile Director App (Expo)',
    detail:
      'Control Hub, Dual-Channel Chat, Live CPU/Memory Monitor, and Voice Provider settings synced over WebSocket (/api/v1/ws).',
  },
];
