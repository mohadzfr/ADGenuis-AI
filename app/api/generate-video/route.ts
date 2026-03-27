import { NextRequest } from 'next/server';
import { fal } from '@fal-ai/client';

export const maxDuration = 300;

fal.config({ credentials: process.env.FAL_KEY });

const encoder = new TextEncoder();

function sendEvent(controller: ReadableStreamDefaultController, data: object) {
  controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
}

// ─── Step 1 : ElevenLabs TTS ────────────────────────────────────────────────
async function generateVoiceover(
  text: string,
  voiceId: string,
  speed: number
): Promise<ArrayBuffer> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY manquant dans .env.local');

  // Stability inversement corrélée à la vitesse perçue
  const stability = speed >= 1.25 ? 0.35 : speed <= 0.75 ? 0.65 : 0.45;

  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: { stability, similarity_boost: 0.80, style: 0.35, use_speaker_boost: true },
    }),
    signal: AbortSignal.timeout(60_000),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`ElevenLabs ${res.status}: ${err}`);
  }
  return res.arrayBuffer();
}

// ─── Step 2 : Upload audio → Fal.ai Storage ─────────────────────────────────
async function uploadAudio(audioBuffer: ArrayBuffer): Promise<string> {
  const file = new File([audioBuffer], 'voiceover.mp3', { type: 'audio/mpeg' });
  return fal.storage.upload(file);
}

// ─── Step 3 : 3 plans cinématiques Kling en parallèle ───────────────────────
async function generateCinematicShots(visualIdea: string): Promise<string[]> {
  const base = visualIdea;

  const shotPrompts = [
    // Plan 1 — Macro texture ultra-détaillée
    `${base}. Extreme macro close-up, cinematic depth of field, ultra detailed texture, bokeh background, golden hour lighting, slow motion, luxury product advertisement, 9:16 vertical format`,
    // Plan 2 — Mouvement dynamique
    `${base}. Dynamic cinematic tracking shot, dramatic side lighting, motion blur, vibrant colors, premium brand aesthetic, professional ad quality, 9:16 vertical format`,
    // Plan 3 — Hero shot artistique
    `${base}. Artistic hero shot, high contrast, minimalist dark background, studio lighting, ultra HD, sharp focus, TikTok advertisement style, 9:16 vertical format`,
  ];

  const results = await Promise.all(
    shotPrompts.map((prompt) =>
      fal.subscribe('fal-ai/kling-video/v1.6/standard/text-to-video', {
        input: { prompt, aspect_ratio: '9:16', duration: '5' },
        pollInterval: 5000,
        logs: false,
      })
    )
  );

  return results.map((r) => {
    const url = (r.data as { video: { url: string } }).video?.url;
    if (!url) throw new Error('Fal.ai Kling: aucune URL vidéo retournée');
    return url;
  });
}

// ─── Step 4 : Creatomate — composition dynamique ─────────────────────────────
async function renderFinalVideo(
  videoUrls: string[],
  audioUrl: string,
  hookTitle: string
): Promise<string> {
  const apiKey = process.env.CREATOMATE_API_KEY;
  if (!apiKey) throw new Error('CREATOMATE_API_KEY manquant dans .env.local');

  // 3 clips séquencés : 0s → 5s → 10s
  const videoElements = videoUrls.map((url, i) => ({
    type: 'video',
    track: 1,
    source: url,
    time_in: i * 5,
    duration: 5,
    fit: 'cover',
    volume: '0%',
  }));

  const composition = {
    output_format: 'mp4',
    width: 1080,
    height: 1920,
    frame_rate: 30,
    duration: 'auto',
    elements: [
      // ── Vidéos IA en fond ───────────────────────────────────────────────
      ...videoElements,

      // ── Voix ElevenLabs ─────────────────────────────────────────────────
      {
        type: 'audio',
        track: 2,
        source: audioUrl,
        volume: '100%',
      },

      // ── Texte Hormozi — grand, gras, blanc, contour noir ────────────────
      {
        type: 'text',
        track: 3,
        text: hookTitle,
        y: '74%',
        width: '90%',
        height: 'auto',
        x_alignment: '50%',
        y_alignment: '0%',
        font_family: 'Montserrat',
        font_weight: '900',
        font_size: '9 vmin',
        fill_color: '#FFFFFF',
        stroke_color: '#000000',
        stroke_width: '2.5 vmin',
        text_wrap: true,
        text_alignment: 'center',
        shadow_color: 'rgba(0,0,0,0.6)',
        shadow_blur: '4 vmin',
      },
    ],
  };

  const res = await fetch('https://api.creatomate.com/v1/renders', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ source: composition }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(`Creatomate submit: ${JSON.stringify(data)}`);

  const renderId: string = data[0]?.id;
  if (!renderId) throw new Error('Creatomate: aucun render ID retourné');

  // Polling jusqu'à completion (max 6 min)
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 3000));

    const poll = await fetch(`https://api.creatomate.com/v1/renders/${renderId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const pollData = await poll.json();

    if (pollData.status === 'succeeded') {
      if (!pollData.url) throw new Error('Creatomate: render terminé mais URL manquante');
      return `${pollData.url}?t=${Date.now()}`;
    }
    if (pollData.status === 'failed') {
      throw new Error(`Creatomate render failed: ${pollData.error_message ?? 'erreur inconnue'}`);
    }
  }

  throw new Error('Creatomate: timeout après 6 minutes de polling');
}

// ─── Route Handler ───────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const { script, voiceSettings } = await req.json();

  const voiceId = voiceSettings?.voiceId ?? 'pNInz6obpgDQGcFmaJgB';
  const speed    = voiceSettings?.speed   ?? 1;

  const voiceText = [script?.hook_title, script?.voiceover_text]
    .filter(Boolean)
    .join(' ')
    .trim() || 'Découvre le produit qui va changer ta vie !';

  const visualPrompt =
    script?.visual_idea || script?.hook_title || 'Aesthetic premium product';

  const hookTitle = script?.hook_title || '';

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // ── Étape 1 : Voix ───────────────────────────────────────────────────
        sendEvent(controller, {
          type: 'status',
          step: 1,
          message: 'Génération de la voix-off IA avec ElevenLabs...',
        });
        const audioBuffer = await generateVoiceover(voiceText, voiceId, speed);

        // ── Étape 2 : Upload audio ───────────────────────────────────────────
        sendEvent(controller, {
          type: 'status',
          step: 2,
          message: "Upload de l'audio vers le cloud...",
        });
        const audioUrl = await uploadAudio(audioBuffer);

        // ── Étape 3 : 3 plans IA en parallèle ───────────────────────────────
        sendEvent(controller, {
          type: 'status',
          step: 3,
          message: 'Génération de 3 plans cinématiques IA en parallèle... (2-3 min)',
        });
        const videoUrls = await generateCinematicShots(visualPrompt);

        // ── Étape 4 : Montage final ──────────────────────────────────────────
        sendEvent(controller, {
          type: 'status',
          step: 4,
          message: 'Assemblage final — séquençage des plans + voix...',
        });
        const finalVideoUrl = await renderFinalVideo(videoUrls, audioUrl, hookTitle);

        sendEvent(controller, { type: 'complete', videoUrl: finalVideoUrl });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Erreur inconnue';
        sendEvent(controller, { type: 'error', message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
