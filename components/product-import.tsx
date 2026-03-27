"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, CheckCircle2 } from "lucide-react"

interface ProductImportProps {
  productUrl: string
  setProductUrl: (url: string) => void
  onAnalyze: () => void
  isAnalyzed: boolean
}

export function ProductImport({
  productUrl,
  setProductUrl,
  onAnalyze,
  isAnalyzed,
}: ProductImportProps) {
  return (
    <Card className="border-border">
      <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center justify-center size-7 sm:size-8 rounded-full bg-primary/10 text-primary font-semibold text-xs sm:text-sm">
            1
          </div>
          <CardTitle className="text-base sm:text-xl">
            Importation du produit
          </CardTitle>
          {isAnalyzed && (
            <CheckCircle2 className="size-4 sm:size-5 text-emerald-500 ml-auto" />
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
        {/* Stack vertically on mobile, horizontal on larger screens */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Collez le lien de votre produit Shopify..."
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              className="h-11 sm:h-12 text-sm sm:text-base bg-input border-border placeholder:text-muted-foreground"
            />
          </div>
          <Button
            onClick={onAnalyze}
            disabled={!productUrl.trim() || isAnalyzed}
            className="h-11 sm:h-12 px-4 sm:px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-sm sm:text-base w-full sm:w-auto"
          >
            <Search className="size-4 mr-2" />
            Analyser
          </Button>
        </div>
        {isAnalyzed && (
          <div className="mt-4 p-3 sm:p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-xs sm:text-sm text-emerald-400 font-medium">
              Produit analyse avec succes ! Choisissez maintenant votre angle
              d&apos;attaque.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
