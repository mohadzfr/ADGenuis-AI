"use client"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, Target, MessageSquare, TrendingUp } from "lucide-react"

// ON MET A JOUR LA LISTE DES INVITÉS : on ajoute "scripts"
interface HookSelectionProps {
  selectedHook: number | null
  onSelectHook: (index: number) => void
  scripts?: any[] // Le "?" veut dire que cette donnée est optionnelle (au cas où ça charge)
}

// On garde les icônes pour faire joli selon l'angle
const getIconForAngle = (index: number) => {
  if (index === 0) return Target
  if (index === 1) return MessageSquare
  return TrendingUp
}

// ON REÇOIT LA DONNÉE "scripts" ICI
export function HookSelection({ selectedHook, onSelectHook, scripts = [] }: HookSelectionProps) {
  
  // S'il n'y a pas encore de scripts générés, on n'affiche rien
  if (!scripts || scripts.length === 0) return null

  return (
    <Card className="border-border">
      <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center justify-center size-7 sm:size-8 rounded-full bg-primary/10 text-primary font-semibold text-xs sm:text-sm">
            2
          </div>
          <CardTitle className="text-base sm:text-xl">
            Choisissez votre angle d&apos;attaque
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          
          {/* ON BOUCLE SUR LES VRAIS SCRIPTS DE CHATGPT */}
          {scripts.map((script, index) => {
            const Icon = getIconForAngle(index) // On prend une icône au hasard
            
            return (
            <button
              key={index}
              onClick={() => onSelectHook(index)}
              className={cn(
                "group relative p-4 sm:p-5 rounded-xl border-2 text-left transition-all duration-200",
                selectedHook === index
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-primary/50 hover:bg-primary/5"
              )}
            >
              {/* Selected indicator */}
              {selectedHook === index && (
                <div className="absolute top-3 right-3 size-2.5 sm:size-3 rounded-full bg-primary" />
              )}

              <div className="flex flex-col gap-2 sm:gap-3">
                <div
                  className={cn(
                    "size-9 sm:size-10 rounded-lg flex items-center justify-center transition-colors",
                    selectedHook === index
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                  )}
                >
                  <Icon className="size-4 sm:size-5" />
                </div>

                <div>
                  {/* ON AFFICHE LE VRAI TEXTE GÉNÉRÉ PAR L'IA */}
                  <h3 className="font-semibold text-sm sm:text-base text-foreground mb-1 line-clamp-1">
                    {script.angle}
                  </h3>
                  <p className="font-medium text-xs sm:text-sm text-primary mb-2 line-clamp-2">
                    &quot;{script.hook_title}&quot;
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-3">
                    {script.voiceover_text}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2">
                  <Clock className="size-3 sm:size-3.5" />
                  <span>Duree estimee : {script.estimated_duration}</span>
                </div>
              </div>
            </button>
          )})}
        </div>
      </CardContent>
    </Card>
  )
}