"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { ProductImport } from "@/components/product-import"
import { HookSelection } from "@/components/hook-selection"
import { VideoGeneration } from "@/components/video-generation"

export default function Dashboard() {
  const [productUrl, setProductUrl] = useState("")
  const [isAnalyzed, setIsAnalyzed] = useState(false)
  const [selectedHook, setSelectedHook] = useState<number | null>(null)
  
  // NOUVEAU : On ajoute des "états" pour gérer le chargement et stocker les scripts
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [generatedScripts, setGeneratedScripts] = useState<any[]>([])

  // NOUVEAU : La fonction magique qui appelle ton fichier route.ts
  const handleAnalyze = async () => {
    if (!productUrl.trim()) return

    setIsAnalyzing(true) // On lance le chargement
    
    try {
      // On envoie le lien à ton back-end (route.ts)
      const response = await fetch('/api/generate-scripts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productInput: productUrl })
      })

      if (!response.ok) {
        throw new Error("Erreur lors de la génération")
      }

      // On récupère la réponse (Le JSON de ChatGPT)
      const data = await response.json()
      
      // On sauvegarde les 3 scripts dans notre variable
      if (data.scripts) {
        setGeneratedScripts(data.scripts)
        setIsAnalyzed(true) // L'analyse est finie, on affiche l'étape 2 !
      }
      
    } catch (error) {
      console.error(error)
      alert("Une erreur est survenue avec l'IA. Vérifie ta clé OpenAI !")
    } finally {
      setIsAnalyzing(false) // On arrête le chargement quoiqu'il arrive
    }
  }

  const handleSelectHook = (hookIndex: number) => {
    setSelectedHook(hookIndex)
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Ambient glow — décoratif */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-80 h-80 bg-indigo-600/8 rounded-full blur-3xl" />
      </div>

      <Sidebar />
      <main className="flex-1 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8 lg:pt-8 overflow-auto">
        <div className="max-w-5xl mx-auto space-y-6 lg:space-y-8">
          <header className="mb-6 lg:mb-8">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/20 uppercase tracking-wider">
                <span className="size-1.5 rounded-full bg-purple-400 animate-pulse" />
                IA Prête
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Nouvelle Vidéo
            </h1>
            <p className="text-sm sm:text-base text-white/50 mt-1">
              Crée une pub virale TikTok/Reels en quelques clics — 100% générée par IA
            </p>
          </header>

          {/* Step 1: Product Import */}
          <ProductImport
            productUrl={productUrl}
            setProductUrl={setProductUrl}
            onAnalyze={handleAnalyze}
            isAnalyzed={isAnalyzed}
          />
          
          {/* Petit message de patience pendant que l'IA réfléchit */}
          {isAnalyzing && (
            <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
              <p className="text-purple-400 animate-pulse text-sm font-medium">
                🧠 L'IA analyse ton produit et rédige les 3 hooks viraux... (ça prend environ 5 à 10 secondes)
              </p>
            </div>
          )}

          {/* Step 2: Hook Selection - On passe les vrais scripts générés au composant ! */}
          {isAnalyzed && generatedScripts.length > 0 && (
            <HookSelection
              selectedHook={selectedHook}
              onSelectHook={handleSelectHook}
              scripts={generatedScripts} // <-- ON ENVOIE LA DONNÉE ICI
            />
          )}

          {/* Step 3: Video Generation */}
          {selectedHook !== null && generatedScripts.length > 0 && (
            <VideoGeneration selectedScript={generatedScripts[selectedHook]} />
          )}
        </div>
      </main>
    </div>
  )
}