"use client"

import { cn } from "@/lib/utils"

export interface VoiceSettings {
  voiceId: string
  language: string
  speed: number // 0.75 | 1 | 1.25
}

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  voiceId: "pNInz6obpgDQGcFmaJgB",
  language: "fr",
  speed: 1,
}

const VOICES = [
  { id: "pNInz6obpgDQGcFmaJgB", name: "Adam",    gender: "H", style: "Dynamique" },
  { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel",  gender: "F", style: "Professionnelle" },
  { id: "AZnzlk1XvdvUeBnXmlld", name: "Domi",    gender: "F", style: "Confiante" },
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Bella",   gender: "F", style: "Chaleureuse" },
  { id: "ErXwobaYiN019PkySvjV", name: "Antoni",  gender: "H", style: "Séduisant" },
  { id: "VR6AewLTigWG4xSOukaG", name: "Arnold",  gender: "H", style: "Puissant" },
]

const LANGUAGES = [
  { code: "fr", label: "🇫🇷 FR" },
  { code: "en", label: "🇺🇸 EN" },
  { code: "es", label: "🇪🇸 ES" },
  { code: "de", label: "🇩🇪 DE" },
  { code: "pt", label: "🇧🇷 PT" },
]

const SPEEDS = [
  { value: 0.75, label: "Lent" },
  { value: 1,    label: "Normal" },
  { value: 1.25, label: "Rapide" },
]

interface VoiceOptionsProps {
  value: VoiceSettings
  onChange: (v: VoiceSettings) => void
}

export function VoiceOptions({ value, onChange }: VoiceOptionsProps) {
  const set = (patch: Partial<VoiceSettings>) => onChange({ ...value, ...patch })

  return (
    <div className="space-y-4">
      {/* Langue */}
      <div>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Langue</p>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => set({ language: lang.code })}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                value.language === lang.code
                  ? "bg-purple-500/20 border-purple-500/60 text-purple-300"
                  : "bg-white/5 border-white/10 text-white/50 hover:border-white/20 hover:text-white/70"
              )}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Voix */}
      <div>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Voix</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {VOICES.map((voice) => (
            <button
              key={voice.id}
              onClick={() => set({ voiceId: voice.id })}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-all",
                value.voiceId === voice.id
                  ? "bg-purple-500/15 border-purple-500/50 text-white"
                  : "bg-white/5 border-white/10 text-white/60 hover:border-white/20 hover:text-white/80"
              )}
            >
              <span
                className={cn(
                  "size-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                  voice.gender === "H"
                    ? "bg-blue-500/20 text-blue-400"
                    : "bg-pink-500/20 text-pink-400"
                )}
              >
                {voice.gender}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{voice.name}</p>
                <p className="text-[10px] text-white/40 truncate">{voice.style}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Vitesse */}
      <div>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Vitesse</p>
        <div className="flex gap-2">
          {SPEEDS.map((s) => (
            <button
              key={s.value}
              onClick={() => set({ speed: s.value })}
              className={cn(
                "flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                value.speed === s.value
                  ? "bg-purple-500/20 border-purple-500/60 text-purple-300"
                  : "bg-white/5 border-white/10 text-white/50 hover:border-white/20 hover:text-white/70"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
