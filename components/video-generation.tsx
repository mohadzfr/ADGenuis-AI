"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { VoiceOptions, DEFAULT_VOICE_SETTINGS, type VoiceSettings } from "@/components/voice-options"
import {
  Sparkles,
  Loader2,
  Mic,
  CloudUpload,
  Film,
  Scissors,
  CheckCircle2,
  Download,
  Copy,
  RotateCcw,
  Play,
  Zap,
  Settings2,
} from "lucide-react"

interface VideoGenerationProps {
  selectedScript?: any
}

type StepStatus = "pending" | "active" | "done"

interface Step {
  id: number
  icon: React.ReactNode
  label: string
  sublabel: string
}

const STEPS: Step[] = [
  {
    id: 1,
    icon: <Mic className="size-5" />,
    label: "Voix-off IA",
    sublabel: "ElevenLabs • Narration ultra-réaliste",
  },
  {
    id: 2,
    icon: <CloudUpload className="size-5" />,
    label: "Upload audio",
    sublabel: "Transfert sécurisé vers le cloud",
  },
  {
    id: 3,
    icon: <Film className="size-5" />,
    label: "3 plans cinématiques IA",
    sublabel: "Kling v1.6 • Macro / Dynamique / Hero shot",
  },
  {
    id: 4,
    icon: <Scissors className="size-5" />,
    label: "Montage & séquençage",
    sublabel: "Creatomate • Plans + voix + texte Hormozi",
  },
]

function saveVideoToHistory(entry: {
  id: string
  title: string
  url: string
  createdAt: string
}) {
  try {
    const raw = localStorage.getItem("adgenius_videos")
    const list = raw ? JSON.parse(raw) : []
    list.unshift(entry)
    localStorage.setItem("adgenius_videos", JSON.stringify(list.slice(0, 50)))
  } catch {}
}

export function VideoGeneration({ selectedScript }: VideoGenerationProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState<number>(0)
  const [currentMessage, setCurrentMessage] = useState<string>("")
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [showVoiceOptions, setShowVoiceOptions] = useState(false)
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(DEFAULT_VOICE_SETTINGS)

  const getStepStatus = (stepId: number): StepStatus => {
    if (!isGenerating && currentStep === 0) return "pending"
    if (stepId < currentStep) return "done"
    if (stepId === currentStep) return "active"
    return "pending"
  }

  const progress = videoUrl ? 100 : currentStep > 0 ? Math.round((currentStep - 1) * 25) : 0

  const handleGenerateVideo = async () => {
    if (!selectedScript) return
    setIsGenerating(true)
    setVideoUrl(null)
    setError(null)
    setCurrentStep(1)
    setCurrentMessage("Démarrage du pipeline IA...")

    try {
      const response = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script: selectedScript, voiceSettings }),
      })

      if (!response.body) throw new Error("Pas de réponse du serveur")

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""

        for (const line of lines) {
          if (!line.startsWith("data: ") || line.length <= 6) continue
          try {
            const data = JSON.parse(line.slice(6))

            if (data.type === "status") {
              setCurrentStep(data.step)
              setCurrentMessage(data.message)
            } else if (data.type === "complete") {
              setCurrentStep(5)
              setVideoUrl(data.videoUrl)
              saveVideoToHistory({
                id: Date.now().toString(),
                title: selectedScript?.hook_title || "Vidéo générée",
                url: data.videoUrl,
                createdAt: new Date().toISOString(),
              })
            } else if (data.type === "error") {
              throw new Error(data.message)
            }
          } catch (parseErr) {
            if (
              parseErr instanceof Error &&
              parseErr.message !== "Unexpected end of JSON input"
            ) {
              throw parseErr
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = () => {
    if (!videoUrl) return
    const a = document.createElement("a")
    a.href = videoUrl
    a.download = `adgenius-${Date.now()}.mp4`
    a.click()
  }

  const handleCopyLink = () => {
    if (!videoUrl) return
    navigator.clipboard.writeText(videoUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleReset = () => {
    setVideoUrl(null)
    setCurrentStep(0)
    setCurrentMessage("")
    setError(null)
  }

  return (
    <Card className="border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
      <CardHeader className="p-4 sm:p-6 pb-3 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-8 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-400 font-bold text-sm">
            3
          </div>
          <div>
            <CardTitle className="text-base sm:text-lg text-white">
              Génération de la vidéo finale
            </CardTitle>
            <p className="text-xs text-white/40 mt-0.5">
              ElevenLabs • Kling v1.6 ×3 plans • Creatomate — environ 3 à 5 minutes
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col xl:flex-row gap-6 xl:gap-8">

          {/* LEFT */}
          <div className="flex-1 space-y-5">

            {/* ── État initial ─────────────────────────────────────────────── */}
            {!isGenerating && !videoUrl && !error && (
              <div className="space-y-4">
                {/* Script preview */}
                {selectedScript && (
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <p className="text-xs font-medium text-purple-400 uppercase tracking-wider">
                      Script sélectionné
                    </p>
                    <p className="text-sm font-semibold text-white">{selectedScript.hook_title}</p>
                    <p className="text-xs text-white/50 line-clamp-2">{selectedScript.voiceover_text}</p>
                  </div>
                )}

                {/* Voice options toggle */}
                <div className="rounded-xl border border-white/10 overflow-hidden">
                  <button
                    onClick={() => setShowVoiceOptions(!showVoiceOptions)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white/3 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Settings2 className="size-4 text-purple-400" />
                      <span className="text-sm font-medium text-white">Options voix & langue</span>
                    </div>
                    <span className="text-xs text-white/40">
                      {showVoiceOptions ? "Masquer ▲" : "Personnaliser ▼"}
                    </span>
                  </button>

                  {showVoiceOptions && (
                    <div className="p-4 border-t border-white/10 bg-white/2">
                      <VoiceOptions value={voiceSettings} onChange={setVoiceSettings} />
                    </div>
                  )}
                </div>

                {/* Generate button */}
                <Button
                  onClick={handleGenerateVideo}
                  className="w-full h-14 text-base font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-0 shadow-[0_0_30px_rgba(147,51,234,0.35)] hover:shadow-[0_0_40px_rgba(147,51,234,0.5)] transition-all duration-300"
                >
                  <Sparkles className="size-5 mr-2" />
                  Générer la Vidéo IA
                  <span className="ml-2 text-xs font-normal opacity-70">~3–5 min</span>
                </Button>

                {/* Steps preview */}
                <div className="space-y-2">
                  {STEPS.map((step) => (
                    <div
                      key={step.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-white/3 border border-white/5 opacity-40"
                    >
                      <div className="size-8 rounded-full bg-white/10 flex items-center justify-center text-white/50 shrink-0">
                        {step.icon}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-white/70">{step.label}</p>
                        <p className="text-[11px] text-white/40">{step.sublabel}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Génération en cours ───────────────────────────────────────── */}
            {isGenerating && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Loader2 className="size-4 text-purple-400 animate-spin shrink-0" />
                    <p className="text-sm font-medium text-purple-300">{currentMessage}</p>
                  </div>
                  <p className="text-xs text-white/40 pl-6">
                    Ne ferme pas la page. La vidéo 9:16 est en cours de création.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-white/40">
                    <span>Progression</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  {STEPS.map((step) => {
                    const status = getStepStatus(step.id)
                    return (
                      <div
                        key={step.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border transition-all duration-500 ${
                          status === "active"
                            ? "bg-purple-500/15 border-purple-500/40"
                            : status === "done"
                            ? "bg-emerald-500/10 border-emerald-500/20"
                            : "bg-white/3 border-white/5 opacity-35"
                        }`}
                      >
                        <div
                          className={`size-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-500 ${
                            status === "active"
                              ? "bg-purple-500/30 text-purple-400"
                              : status === "done"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-white/10 text-white/30"
                          }`}
                        >
                          {status === "done" ? (
                            <CheckCircle2 className="size-4" />
                          ) : status === "active" ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            step.icon
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-xs font-semibold ${
                              status === "active"
                                ? "text-purple-300"
                                : status === "done"
                                ? "text-emerald-400"
                                : "text-white/40"
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="text-[11px] text-white/35 truncate">{step.sublabel}</p>
                        </div>
                        {status === "active" && (
                          <span className="text-[10px] text-purple-400 font-medium shrink-0">
                            En cours...
                          </span>
                        )}
                        {status === "done" && (
                          <span className="text-[10px] text-emerald-400 font-medium shrink-0">
                            Fait ✓
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ── Succès ───────────────────────────────────────────────────── */}
            {videoUrl && !isGenerating && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-start gap-3">
                  <CheckCircle2 className="size-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-400">Vidéo générée avec succès !</p>
                    <p className="text-xs text-white/50 mt-0.5">
                      Voix ElevenLabs • 3 plans Kling v1.6 • Monté par Creatomate
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={handleDownload}
                    className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-0 h-11"
                  >
                    <Download className="size-4 mr-2" />
                    Télécharger
                  </Button>
                  <Button
                    onClick={handleCopyLink}
                    variant="outline"
                    className="border-white/20 bg-white/5 hover:bg-white/10 text-white h-11"
                  >
                    <Copy className="size-4 mr-2" />
                    {copied ? "Copié !" : "Copier le lien"}
                  </Button>
                </div>

                <Button
                  onClick={handleReset}
                  variant="ghost"
                  className="w-full text-white/50 hover:text-white hover:bg-white/5 h-10"
                >
                  <RotateCcw className="size-4 mr-2" />
                  Générer une autre version
                </Button>

                <div className="p-4 rounded-xl bg-gradient-to-r from-purple-900/40 to-indigo-900/40 border border-purple-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="size-4 text-yellow-400" />
                    <p className="text-xs font-semibold text-white">Envie de plus de vidéos ?</p>
                  </div>
                  <p className="text-xs text-white/50">
                    Passe Pro pour des générations illimitées, des voix premium et des templates exclusifs.
                  </p>
                  <Button
                    size="sm"
                    className="mt-3 w-full bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 border border-yellow-500/30 h-9 text-xs"
                  >
                    Voir les offres Pro →
                  </Button>
                </div>
              </div>
            )}

            {/* ── Erreur ───────────────────────────────────────────────────── */}
            {error && !isGenerating && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/25">
                  <p className="text-sm font-semibold text-red-400 mb-1">Une erreur est survenue</p>
                  <p className="text-xs text-white/50 font-mono break-all">{error}</p>
                </div>
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="w-full border-white/20 bg-white/5 hover:bg-white/10 text-white h-11"
                >
                  <RotateCcw className="size-4 mr-2" />
                  Réessayer
                </Button>
              </div>
            )}
          </div>

          {/* RIGHT — Video player */}
          <div className="w-full xl:w-auto xl:shrink-0 flex flex-col items-center gap-3">
            <div className="relative">
              {videoUrl ? (
                <>
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-bold shadow-lg shadow-emerald-500/30">
                    <CheckCircle2 className="size-3" />
                    Vidéo prête
                  </div>
                  <video
                    src={videoUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="aspect-[9/16] w-[260px] rounded-2xl border border-purple-500/40 shadow-[0_0_40px_rgba(147,51,234,0.25)] object-cover"
                  />
                </>
              ) : (
                <div className="aspect-[9/16] w-[260px] rounded-2xl bg-white/5 border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3">
                  {isGenerating ? (
                    <>
                      <div className="size-14 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                        <Loader2 className="size-7 text-purple-400 animate-spin" />
                      </div>
                      <div className="text-center px-4">
                        <p className="text-xs font-medium text-purple-400">Génération en cours</p>
                        <p className="text-[11px] text-white/30 mt-1">Étape {Math.min(currentStep, 4)}/4</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="size-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                        <Play className="size-7 text-white/20 ml-1" />
                      </div>
                      <p className="text-xs text-white/30 text-center px-6">
                        La vidéo apparaîtra ici après génération
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
              <span className="size-1.5 rounded-full bg-purple-400" />
              <span className="text-[11px] text-white/40">Format TikTok / Reels 9:16</span>
            </div>
          </div>

        </div>
      </CardContent>
    </Card>
  )
}
