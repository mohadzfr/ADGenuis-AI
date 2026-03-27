import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialisation d'OpenAI (Il va chercher ta clé secrète dans un fichier .env)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Ton "Cerveau" : Le Prompt Système
const SYSTEM_PROMPT = `Tu es un Media Buyer et Copywriter expert spécialisé dans les publicités TikTok, Instagram Reels et les contenus UGC pour l'e-commerce (Shopify). Tu sais exactement comment capter l'attention dans les 3 premières secondes.

Mission : Je vais te fournir le nom, le lien ou la description d'un produit. Ta mission est de générer 3 scripts de vidéos publicitaires virales avec 3 angles marketing totalement différents.

Règles strictes de rédaction :
1. Le Hook (0-3 secondes) : Doit être hyper agressif, intrigant ou visuel.
2. Le Corps (15-30 secondes) : Focus sur les bénéfices, pas seulement les caractéristiques.
3. L'Appel à l'action (CTA) : Clair et urgent à la fin.
4. Ton de la voix : Naturel, authentique, UGC.

Les 3 angles marketing obligatoires :
- Angle 1 : Le Problème / La Solution
- Angle 2 : Tendance Virale / "TikTok made me buy it"
- Angle 3 : Le Témoignage / Storytime

Tu dois UNIQUEMENT répondre au format JSON strict avec cette structure exacte :
{
  "scripts": [
    {
      "angle": "Nom de l'angle",
      "hook_title": "Titre accrocheur",
      "estimated_duration": "30s",
      "visual_idea": "Description visuelle de la vidéo",
      "voiceover_text": "Texte exact que la voix-off va prononcer"
    }
  ]
}`;

export async function POST(request: Request) {
  try {
    // 1. On récupère ce que l'utilisateur a tapé dans ton interface (le champ de texte)
    const body = await request.json();
    const { productInput } = body;

    // Sécurité : si le champ est vide, on renvoie une erreur
    if (!productInput) {
      return NextResponse.json(
        { error: "Le lien ou la description du produit est manquant." },
        { status: 400 }
      );
    }

    // 2. On appelle l'API d'OpenAI avec notre prompt et l'input du client
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // Le modèle le plus performant actuel
      response_format: { type: "json_object" }, // On force le JSON pour ton front-end
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Voici les infos du produit : ${productInput}. Génère les 3 scripts.` }
      ],
    });

    // 3. On extrait la réponse de l'IA et on la transforme en vrai objet JSON
    const generatedScripts = JSON.parse(response.choices[0].message.content || "{}");

    // 4. On renvoie le résultat à ton beau site pour remplir les 3 cartes !
    return NextResponse.json(generatedScripts);

  } catch (error) {
    console.error("Erreur API OpenAI:", error);
    // En cas de bug d'OpenAI, ton site ne crash pas, il affiche ce message :
    return NextResponse.json(
      { error: "Erreur lors de la génération des scripts." },
      { status: 500 }
    );
  }
}