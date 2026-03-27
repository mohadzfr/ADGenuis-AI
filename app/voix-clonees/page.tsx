"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Mic, Upload, Trash2, Play, Lock, CheckCircle2, AlertCircle } from "lucide-react"

const DEMO_VOICES = [
  { id: "1", name: "Ma Voix Pro", duration: "2 min 34 s", status: "ready", createdAt: "15 jan. 2026" },
  { id: "2", name: "Voix Commerciale", duration: "1 min 58 s", status: "processing", createdAt: "20 jan. 2026" },
]

export default function VoixCloneesPage() {
  const [dragging, setDragging] = useState(false)
  const [voiceName, setVoiceName] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [voices] = useState(DEMO_VOICES)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped?.type.startsWith("audio/")) setFile(dropped)
  }

  return (
    <div className="flex min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-80 h-80 bg-indigo-600/8 rounded-full blur-3xl" />
      </div>

      <Sidebar />

      <main className="flex-1 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8 lg:pt-8 overflow-auto">
        <div className="max-w-3xl mx-auto space-y-8">
          <header>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/20 uppercase tracking-wider">
                <Lock className="size-3" />
                Pro
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Voix Clonées</h1>
            <p className="text-sm text-white/50 mt-1">
              Clone ta propre voix ou celle d'un client via ElevenLabs pour des pubs ultra-personnalisées
            </p>
          </header>

          {/* Upload zone */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-5">
            <h2 className="text-base font-semibold text-white">Cloner une nouvelle voix</h2>

            {/* Voice name */}
            <div>
              <label className="text-xs font-medium text-white/50 uppercase tracking-wider mb-2 block">
                Nom de la voix
              </label>
              <input
                type="text"
                placeholder="Ex: Ma voix commerciale"
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-white/30 text-sm focus:outline-none focus:border-purple-500/50"
              />
            </div>

            {/* Drop zone */}
            <div>
              <label className="text-xs font-medium text-white/50 uppercase tracking-wider mb-2 block">
                Sample audio (MP3 / WAV — min. 1 min, recommandé 3 min)
              </label>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`relative flex flex-col items-center justify-center gap-3 p-10 rounded-xl border-2 border-dashed transition-all cursor-pointer ${
                  dragging
                    ? "border-purple-500/60 bg-purple-500/10"
                    : file
                    ? "border-emerald-500/40 bg-emerald-500/5"
                    : "border-white/15 bg-white/3 hover:border-white/25"
                }`}
                onClick={() => document.getElementById("audio-input")?.click()}
              >
                <input
                  id="audio-input"
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
                {file ? (
                  <>
                    <CheckCircle2 className="size-8 text-emerald-400" />
                    <p className="text-sm font-medium text-emerald-400">{file.name}</p>
                    <p className="text-xs text-white/40">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                  </>
                ) : (
                  <>
                    <Upload className="size-8 text-white/30" />
                    <div className="text-center">
                      <p className="text-sm font-medium text-white/60">
                        Glisse ton fichier audio ici
                      </p>
                      <p className="text-xs text-white/30 mt-1">ou clique pour parcourir</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <AlertCircle className="size-4 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-300/80">
                Le clonage de voix utilise l'API ElevenLabs Instant Voice Cloning. Assure-toi d'avoir
                les droits sur l'audio uploadé. Disponible sur les plans Pro et Business.
              </p>
            </div>

            <Button
              disabled={!file || !voiceName.trim()}
              className="w-full h-11 font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-0 disabled:opacity-40"
            >
              <Mic className="size-4 mr-2" />
              Cloner cette voix
            </Button>
          </div>

          {/* Existing cloned voices */}
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-white">Mes voix clonées</h2>
            {voices.length === 0 ? (
              <p className="text-sm text-white/30 py-6 text-center">
                Aucune voix clonée pour l'instant
              </p>
            ) : (
              voices.map((voice) => (
                <div
                  key={voice.id}
                  className="flex items-center gap-4 p-4 rounded-xl border border-white/10 bg-white/5 hover:border-white/15 transition-colors"
                >
                  <div className="size-10 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shrink-0">
                    <Mic className="size-4 text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{voice.name}</p>
                    <p className="text-xs text-white/40 mt-0.5">
                      {voice.duration} · {voice.createdAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {voice.status === "processing" ? (
                      <span className="text-[11px] px-2 py-1 rounded-full bg-yellow-500/15 text-yellow-400 border border-yellow-500/25">
                        Traitement...
                      </span>
                    ) : (
                      <span className="text-[11px] px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                        Prête
                      </span>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="size-8 p-0 text-white/30 hover:text-purple-400 hover:bg-purple-500/10"
                    >
                      <Play className="size-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="size-8 p-0 text-white/30 hover:text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
