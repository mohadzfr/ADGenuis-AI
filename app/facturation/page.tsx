"use client"

import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Zap, Crown, Building2, CreditCard, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

const PLANS = [
  {
    id: "free",
    name: "Gratuit",
    price: "0€",
    period: "",
    icon: Zap,
    iconColor: "text-white/50",
    iconBg: "bg-white/10",
    current: false,
    badge: null,
    features: [
      "5 vidéos / mois",
      "Kling v1.6 standard",
      "6 voix ElevenLabs",
      "720p HD",
      "Watermark AdGenius",
    ],
    disabled: ["Voix clonées", "Templates premium", "Support prioritaire"],
    cta: "Plan actuel",
    ctaVariant: "outline" as const,
    ctaDisabled: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: "29€",
    period: "/ mois",
    icon: Crown,
    iconColor: "text-purple-400",
    iconBg: "bg-purple-500/20",
    current: true,
    badge: "Populaire",
    features: [
      "50 vidéos / mois",
      "Kling v1.6 Pro quality",
      "6 voix ElevenLabs + voix clonées",
      "1080p Full HD 9:16",
      "Sans watermark",
      "Support prioritaire",
      "Accès aux nouveaux modèles IA",
    ],
    disabled: [],
    cta: "Passer Pro",
    ctaVariant: "default" as const,
    ctaDisabled: false,
  },
  {
    id: "business",
    name: "Business",
    price: "99€",
    period: "/ mois",
    icon: Building2,
    iconColor: "text-yellow-400",
    iconBg: "bg-yellow-500/15",
    current: false,
    badge: null,
    features: [
      "Vidéos illimitées",
      "Tous les modèles IA (Kling, Luma, Sora)",
      "Voix clonées illimitées",
      "4K Ultra HD",
      "API access",
      "Account manager dédié",
      "Intégration Shopify / WooCommerce",
    ],
    disabled: [],
    cta: "Contacter l'équipe",
    ctaVariant: "outline" as const,
    ctaDisabled: false,
  },
]

function PlanCard({ plan }: { plan: (typeof PLANS)[0] }) {
  const Icon = plan.icon
  const isPro = plan.id === "pro"

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-2xl border p-6 transition-all",
        isPro
          ? "border-purple-500/50 bg-gradient-to-b from-purple-950/60 to-purple-950/20 shadow-[0_0_40px_rgba(147,51,234,0.15)]"
          : "border-white/10 bg-white/5"
      )}
    >
      {plan.badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-purple-500 text-white text-[11px] font-bold">
          {plan.badge}
        </div>
      )}

      {plan.current && (
        <div className="absolute top-4 right-4 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
          Plan actuel
        </div>
      )}

      <div className="flex items-center gap-3 mb-5">
        <div className={cn("size-10 rounded-xl flex items-center justify-center", plan.iconBg)}>
          <Icon className={cn("size-5", plan.iconColor)} />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">{plan.name}</h3>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-white">{plan.price}</span>
            {plan.period && <span className="text-sm text-white/40">{plan.period}</span>}
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-2 mb-6">
        {plan.features.map((f) => (
          <div key={f} className="flex items-start gap-2">
            <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span className="text-xs text-white/70">{f}</span>
          </div>
        ))}
        {plan.disabled.map((f) => (
          <div key={f} className="flex items-start gap-2 opacity-35">
            <div className="size-3.5 rounded-full border border-white/30 shrink-0 mt-0.5" />
            <span className="text-xs text-white/40 line-through">{f}</span>
          </div>
        ))}
      </div>

      <Button
        disabled={plan.ctaDisabled}
        variant={plan.ctaVariant}
        className={cn(
          "w-full h-11 font-semibold",
          isPro && !plan.ctaDisabled
            ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-0 shadow-[0_0_20px_rgba(147,51,234,0.3)]"
            : plan.ctaDisabled
            ? "opacity-40 cursor-not-allowed border-white/15 text-white/40"
            : "border-white/20 bg-white/5 hover:bg-white/10 text-white"
        )}
      >
        {plan.cta}
      </Button>
    </div>
  )
}

export default function FacturationPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-80 h-80 bg-indigo-600/8 rounded-full blur-3xl" />
      </div>

      <Sidebar />

      <main className="flex-1 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8 lg:pt-8 overflow-auto">
        <div className="max-w-5xl mx-auto space-y-10">

          <header>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Facturation</h1>
            <p className="text-sm text-white/50 mt-1">
              Gère ton abonnement et consulte ta consommation de crédits
            </p>
          </header>

          {/* Current usage */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4">
              Utilisation ce mois-ci
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: "Vidéos générées", value: "7", max: "50", pct: 14 },
                { label: "Crédits audio ElevenLabs", value: "12 340", max: "50 000 car.", pct: 25 },
                { label: "Stockage cloud", value: "1.2 Go", max: "10 Go", pct: 12 },
              ].map((stat) => (
                <div key={stat.label} className="space-y-2">
                  <div className="flex justify-between text-xs text-white/50">
                    <span>{stat.label}</span>
                    <span className="text-white/70 font-medium">{stat.value}</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"
                      style={{ width: `${stat.pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-white/30">sur {stat.max}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div>
            <h2 className="text-lg font-bold text-white mb-1">Choisir un plan</h2>
            <p className="text-sm text-white/40 mb-6">Sans engagement · Annule à tout moment</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PLANS.map((plan) => (
                <PlanCard key={plan.id} plan={plan} />
              ))}
            </div>
          </div>

          {/* Stripe notice */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-white/3 border border-white/10">
            <CreditCard className="size-5 text-white/30 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-white/60">Paiement sécurisé via Stripe</p>
              <p className="text-xs text-white/30 mt-0.5">
                Visa, Mastercard, CB, Apple Pay. Tes données bancaires ne sont jamais stockées sur nos serveurs.
              </p>
            </div>
            <AlertCircle className="size-4 text-yellow-500/60 shrink-0 mt-0.5 ml-auto" />
          </div>

        </div>
      </main>
    </div>
  )
}
