"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Download, Copy, Trash2, FolderOpen, Plus, CheckCircle2 } from "lucide-react"
import Link from "next/link"

interface SavedVideo {
  id: string
  title: string
  url: string
  createdAt: string
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function VideoCard({ video, onDelete }: { video: SavedVideo; onDelete: (id: string) => void }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(video.url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const a = document.createElement("a")
    a.href = video.url
    a.download = `adgenius-${video.id}.mp4`
    a.click()
  }

  return (
    <div className="group rounded-2xl border border-white/10 bg-white/5 overflow-hidden hover:border-purple-500/30 transition-all duration-300">
      {/* Video preview */}
      <div className="relative aspect-[9/16] max-h-64 bg-black/30 overflow-hidden">
        <video
          src={video.url}
          muted
          loop
          playsInline
          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
          onMouseEnter={(e) => (e.currentTarget as HTMLVideoElement).play()}
          onMouseLeave={(e) => {
            const v = e.currentTarget as HTMLVideoElement
            v.pause()
            v.currentTime = 0
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-2 left-2 right-2">
          <p className="text-xs font-semibold text-white line-clamp-2">{video.title}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="p-3 space-y-2">
        <p className="text-[11px] text-white/30">{formatDate(video.createdAt)}</p>
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={handleDownload}
            className="flex-1 h-8 text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30"
          >
            <Download className="size-3 mr-1" />
            DL
          </Button>
          <Button
            size="sm"
            onClick={handleCopy}
            variant="outline"
            className="flex-1 h-8 text-xs border-white/15 bg-white/5 hover:bg-white/10 text-white/60"
          >
            {copied ? <CheckCircle2 className="size-3 mr-1 text-emerald-400" /> : <Copy className="size-3 mr-1" />}
            {copied ? "OK" : "Lien"}
          </Button>
          <Button
            size="sm"
            onClick={() => onDelete(video.id)}
            variant="ghost"
            className="h-8 w-8 p-0 text-white/30 hover:text-red-400 hover:bg-red-500/10"
          >
            <Trash2 className="size-3" />
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function MesVideosPage() {
  const [videos, setVideos] = useState<SavedVideo[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem("adgenius_videos")
      setVideos(raw ? JSON.parse(raw) : [])
    } catch {}
    setLoaded(true)
  }, [])

  const handleDelete = (id: string) => {
    const updated = videos.filter((v) => v.id !== id)
    setVideos(updated)
    localStorage.setItem("adgenius_videos", JSON.stringify(updated))
  }

  return (
    <div className="flex min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-80 h-80 bg-indigo-600/8 rounded-full blur-3xl" />
      </div>

      <Sidebar />

      <main className="flex-1 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8 lg:pt-8 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <header className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Mes Vidéos</h1>
            <p className="text-sm text-white/50 mt-1">
              {videos.length} vidéo{videos.length !== 1 ? "s" : ""} générée{videos.length !== 1 ? "s" : ""}
            </p>
          </header>

          {!loaded ? (
            <div className="flex items-center justify-center py-20">
              <div className="size-8 rounded-full border-2 border-purple-500/30 border-t-purple-500 animate-spin" />
            </div>
          ) : videos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-5">
              <div className="size-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                <FolderOpen className="size-10 text-white/20" />
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-white/60">Aucune vidéo pour l'instant</p>
                <p className="text-sm text-white/30 mt-1">
                  Génère ta première pub IA pour la voir apparaître ici
                </p>
              </div>
              <Link href="/">
                <Button className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-0">
                  <Plus className="size-4 mr-2" />
                  Créer une vidéo
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="flex justify-end mb-4">
                <Link href="/">
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-0"
                  >
                    <Plus className="size-4 mr-2" />
                    Nouvelle vidéo
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {videos.map((v) => (
                  <VideoCard key={v.id} video={v} onDelete={handleDelete} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
