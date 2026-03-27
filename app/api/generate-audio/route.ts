import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    // On récupère le texte exact du script que l'utilisateur a choisi
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json({ error: "Texte manquant" }, { status: 400 });
    }

    // On utilise la voix d'Adam (une voix masculine très naturelle chez ElevenLabs)
    // Tu pourras la changer plus tard si tu veux une voix féminine ou plus dynamique !
    const VOICE_ID = 'pNInz6obpgDQGcFmaJgB'; 
    const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;

    // On appelle l'API d'ElevenLabs
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'xi-api-key': ELEVENLABS_API_KEY || '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text,
          model_id: 'eleven_multilingual_v2', // Le meilleur modèle qui parle un français parfait !
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          }
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Erreur lors de la génération avec ElevenLabs');
    }

    // On récupère le fichier audio MP3
    const audioBuffer = await response.arrayBuffer();
    
    // On renvoie le fichier MP3 directement à ton site
    return new NextResponse(audioBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
      },
    });

  } catch (error) {
    console.error("Erreur API ElevenLabs:", error);
    return NextResponse.json({ error: "Erreur serveur audio" }, { status: 500 });
  }
}