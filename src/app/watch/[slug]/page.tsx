'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ChevronLeft, ChevronRight, Play, Plus, Share2, Info, Heart, Star, Download, Tv, Film, Clock, MapPin, Users, Award } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { VideoPlayer } from '@/components/ui/video-player'
import { VideoCard } from '@/components/ui/video-card'
import { Video, Episode } from '@/types/video'

export default function WatchPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()
  const slug = params.slug as string
  const episodeId = searchParams.get('episode')

  const [video, setVideo] = useState<Video | null>(null)
  const [episodes, setEpisodes] = useState<Episode[]>([])
  const [relatedVideos, setRelatedVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'episodes' | 'details' | 'more'>('episodes')
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null)
  const [showPlayer, setShowPlayer] = useState(false)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      try {
        const [videoRes, episodesRes, relatedRes] = await Promise.all([
          fetch(`/api/videos/${slug}`),
          fetch(`/api/videos/${slug}/episodes`),
          fetch(`/api/videos/${slug}/related`),
        ])

        const videoData = await videoRes.json()
        if (!videoRes.ok) throw new Error(videoData.error)
        setVideo(videoData.video)

        const episodesData = await episodesRes.json()
        setEpisodes(episodesData.episodes || [])

        const relatedData = await relatedRes.json()
        setRelatedVideos(relatedData.videos || [])

        // Auto-select episode
        if (episodesData.episodes?.length) {
          let episode = episodesData.episodes.find((e: Episode) => e.id === episodeId)
          if (!episode) episode = episodesData.episodes[0]
          setSelectedEpisode(episode)
          setShowPlayer(true)
        }
      } catch (error) {
        console.error('Failed to fetch video:', error)
        router.push('/browse')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [slug, episodeId, router])

  const handleEpisodeSelect = (episode: Episode) => {
    setSelectedEpisode(episode)
    setShowPlayer(true)
    router.push(`/watch/${slug}?episode=${episode.id}`, { scroll: false })
  }

  const handleNextEpisode = () => {
    if (!selectedEpisode || episodes.length === 0) return
    const currentIndex = episodes.findIndex(e => e.id === selectedEpisode.id)
    if (currentIndex < episodes.length - 1) {
      const nextEpisode = episodes[currentIndex + 1]
      handleEpisodeSelect(nextEpisode)
    }
  }

  const handlePreviousEpisode = () => {
    if (!selectedEpisode || episodes.length === 0) return
    const currentIndex = episodes.findIndex(e => e.id === selectedEpisode.id)
    if (currentIndex > 0) {
      const prevEpisode = episodes[currentIndex - 1]
      handleEpisodeSelect(prevEpisode)
    }
  }

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950">
        <div className="max-w-7xl mx-auto px-6 py-8 animate-pulse">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="aspect-video bg-gray-900 rounded-lg" />
              <div className="h-8 bg-gray-900 rounded w-1/3" />
              <div className="h-64 bg-gray-900 rounded" />
            </div>
            <div className="space-y-4">
              <div className="h-32 bg-gray-900 rounded" />
              <div className="h-32 bg-gray-900 rounded" />
              <div className="h-32 bg-gray-900 rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!video) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center px-6">
          <h1 className="text-2xl font-bold text-white mb-2">Video not found</h1>
          <Button onClick={() => router.push('/browse')}>Browse Catalog</Button>
        </div>
      </div>
    )
  }

  const currentSeason = selectedEpisode?.seasonNumber || 1
  const seasonEpisodes = episodes.filter(e => e.seasonNumber === currentSeason)
  const seasons = Array.from(new Set(episodes.map(e => e.seasonNumber))).sort((a, b) => a - b)

  return (
    <div className="min-h-screen bg-gray-950">
      {showPlayer && selectedEpisode && (
        <VideoPlayer
          src={selectedEpisode.hlsUrl || ''}
          poster={selectedEpisode.thumbnailUrl || video.thumbnailUrl || ''}
          title={`${video.title} - ${selectedEpisode.title}`}
          onEnded={handleNextEpisode}
          onNextEpisode={handleNextEpisode}
          onPreviousEpisode={handlePreviousEpisode}
          autoPlay
          showNextEpisode={episodeIndex(selectedEpisode, episodes) < episodes.length - 1}
          videoId={selectedEpisode.id}
          episodeId={selectedEpisode.id}
        />
      )}

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {!showPlayer && (
              <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
                {video.backdropUrl && (
                  <img
                    src={video.backdropUrl}
                    alt=""
                    className="w-full h-full object-cover opacity-50"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <Button
                    size="lg"
                    className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-500"
                    onClick={() => setShowPlayer(true)}
                  >
                    <Play className="w-8 h-8 ml-1 text-white" />
                  </Button>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent" />
              </div>
            )}

            <div className="flex flex-wrap items-start gap-4">
              <div className="flex gap-2">
                <Button
                  size="lg"
                  className="w-auto md:w-[200px] justify-center gap-2"
                  onClick={() => setShowPlayer(true)}
                  disabled={!selectedEpisode}
                >
                  <Play className="w-5 h-5" />
                  {selectedEpisode ? `Play Episode ${selectedEpisode.episodeNumber}` : 'Play'}
                </Button>
                <Button variant="outline" size="lg" className="w-auto md:w-[200px] justify-center gap-2 bg-white/10 hover:bg-white/20 border-white/20 text-white">
                  <Plus className="w-5 h-5" />
                  My List
                </Button>
              </div>
              <div className="flex gap-2 ml-auto">
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                  <Share2 className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                  <Download className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
              {video.type === 'SERIES' && (
                <span className="px-2 py-1 text-xs font-medium bg-gray-800 rounded">
                  Series
                </span>
              )}
              {video.type === 'MOVIE' && (
                <span className="px-2 py-1 text-xs font-medium bg-gray-800 rounded">
                  Movie
                </span>
              )}
              <span className="px-2 py-1 text-xs font-medium bg-gray-800 rounded">
                {video.ageRating}
              </span>
              <span className="px-2 py-1 text-xs font-medium bg-gray-800 rounded">
                {video.releaseYear}
              </span>
              {video.isExclusive && (
                <span className="px-2 py-1 text-xs font-medium bg-red-900/30 text-red-400 rounded border border-red-500/30">
                  Exclusive
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {video.duration ? formatDuration(video.duration) : '—'}
              </span>
              <span className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                {video.rating?.toFixed(1) || '—'}%
              </span>
            </div>

            <Tabs defaultValue="episodes" onValueChange={(value) => setActiveTab(value as 'episodes' | 'details' | 'more')}>
              <TabsList className="bg-gray-900/50 border border-gray-800 rounded-lg p-1">
                <TabsTrigger value="episodes" disabled={video.type !== 'SERIES'}>
                  Episodes {video.type === 'SERIES' && `(${episodes.length})`}
                </TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="more">More Like This</TabsTrigger>
              </TabsList>

              <TabsContent value="episodes" className="pt-4">
                {video.type === 'SERIES' ? (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-white">Season {currentSeason}</h3>
                      <select
                        value={currentSeason}
                        onChange={(e) => {
                          const season = parseInt(e.target.value)
                          const firstEp = episodes.find(e => e.seasonNumber === season)
                          if (firstEp) handleEpisodeSelect(firstEp)
                        }}
                        className="bg-gray-800 border border-gray-700 rounded px-3 py-1 text-sm text-white"
                      >
                        {seasons.map(s => (
                          <option key={s} value={s}>Season {s}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {seasonEpisodes.map((episode) => (
                        <EpisodeCard
                          key={episode.id}
                          episode={episode}
                          isSelected={selectedEpisode?.id === episode.id}
                          onClick={() => handleEpisodeSelect(episode)}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400">Episodes are only available for series.</p>
                )}
              </TabsContent>

              <TabsContent value="details" className="pt-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-400 mb-2">About</h4>
                    <p className="text-gray-300 leading-relaxed">{video.description}</p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <DetailItem label="Release Year" value={video.releaseYear?.toString() || '—'} icon={MapPin} />
                    <DetailItem label="Duration" value={video.duration ? formatDuration(video.duration) : '—'} icon={Clock} />
                    <DetailItem label="Age Rating" value={video.ageRating || '—'} icon={Award} />
                    <DetailItem label="Type" value={video.type || '—'} icon={video.type === 'SERIES' ? Tv : Film} />
                  </div>
                  {video.category && (
                    <div>
                      <h4 className="font-medium text-gray-400 mb-2">Genre</h4>
                      <div className="flex flex-wrap gap-2">
                        <span className="px-3 py-1 text-sm bg-gray-800 rounded text-gray-300">
                          {video.category.name}
                        </span>
                      </div>
                    </div>
                  )}
                  {video.cast && (
                    <div>
                      <h4 className="font-medium text-gray-400 mb-2">Cast</h4>
                      <p className="text-gray-300">{video.cast}</p>
                    </div>
                  )}
                  {video.crew && (
                    <div>
                      <h4 className="font-medium text-gray-400 mb-2">Crew</h4>
                      <p className="text-gray-300">{video.crew}</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="more" className="pt-4">
                {relatedVideos.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {relatedVideos.map((related) => (
                      <VideoCard
                        key={related.id}
                        video={related}
                        size="medium"
                        onPlay={() => router.push(`/watch/${related.slug}`)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400">No similar content found.</p>
                )}
              </TabsContent>
            </Tabs>
          </div>

          <aside className="space-y-6">
            <Card className="bg-gray-900/50 border-gray-800">
              <CardContent className="p-4">
                <h3 className="font-semibold text-white mb-4">Up Next</h3>
                {episodes.length > 0 && selectedEpisode && (
                  <>
                    {episodeIndex(selectedEpisode, episodes) < episodes.length - 1 && (
                      <NextEpisodeCard
                        episode={episodes[episodeIndex(selectedEpisode, episodes) + 1]}
                        onPlay={() => handleNextEpisode()}
                      />
                    )}
                    {seasonEpisodes.slice(0, 5).map((ep) => (
                      <MiniEpisodeCard
                        key={ep.id}
                        episode={ep}
                        isCurrent={selectedEpisode?.id === ep.id}
                        onClick={() => handleEpisodeSelect(ep)}
                      />
                    ))}
                  </>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  )
}

function EpisodeCard({ episode, isSelected, onClick }: { episode: Episode; isSelected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`relative group p-3 rounded-lg transition-all text-left ${
        isSelected
          ? 'bg-red-900/30 border border-red-500/50'
          : 'bg-gray-800/50 border border-gray-700 hover:border-gray-600 hover:bg-gray-800'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative w-24 h-13.5 flex-shrink-0 rounded bg-gray-700 overflow-hidden">
          {episode.thumbnailUrl && (
            <img src={episode.thumbnailUrl} alt="" className="w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Play className="w-6 h-6 text-white" />
          </div>
          {isSelected && (
            <div className="absolute top-1 left-1 w-2 h-2 bg-red-500 rounded-full" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500 mb-1">Episode {episode.episodeNumber}</p>
          <h4 className="font-medium text-white truncate mb-1">{episode.title}</h4>
          <p className="text-xs text-gray-400">{episode.duration ? formatDuration(episode.duration) : ''}</p>
        </div>
      </div>
    </button>
  )
}

function MiniEpisodeCard({ episode, isCurrent, onClick }: { episode: Episode; isCurrent: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors text-left ${
        isCurrent ? 'bg-red-900/30' : 'hover:bg-gray-800/50'
      }`}
    >
      <div className="relative w-16 h-9 flex-shrink-0 rounded bg-gray-700 overflow-hidden">
        {episode.thumbnailUrl && (
          <img src={episode.thumbnailUrl} alt="" className="w-full h-full object-cover" />
        )}
        <span className="absolute bottom-0 right-0 m-1 text-xs bg-black/80 text-white px-1.5 py-0.5 rounded">
          Ep {episode.episodeNumber}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{episode.title}</p>
        <p className="text-xs text-gray-400">{episode.duration ? formatDuration(episode.duration) : ''}</p>
      </div>
      {isCurrent && <Play className="w-5 h-5 text-red-500" />}
    </button>
  )
}

function NextEpisodeCard({ episode, onPlay }: { episode: Episode; onPlay: () => void }) {
  return (
    <div className="p-3 bg-gray-800/50 rounded-lg border border-gray-700">
      <p className="text-xs text-red-400 font-medium mb-2">Playing Next</p>
      <button onClick={onPlay} className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800 transition-colors text-left">
        <div className="relative w-16 h-9 flex-shrink-0 rounded bg-gray-700 overflow-hidden">
          {episode.thumbnailUrl && (
            <img src={episode.thumbnailUrl} alt="" className="w-full h-full object-cover" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">Episode {episode.episodeNumber}: {episode.title}</p>
          <p className="text-xs text-gray-400">{episode.duration ? formatDuration(episode.duration) : ''}</p>
        </div>
        <Play className="w-5 h-5 text-red-500" />
      </button>
    </div>
  )
}

function DetailItem({ label, value, icon: Icon }: { label: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex flex-col items-center gap-1 p-3 bg-gray-800/50 rounded-lg">
      <Icon className="w-5 h-5 text-gray-400" />
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-sm font-medium text-white text-center">{value}</span>
    </div>
  )
}

const episodeIndex = (episode: Episode, episodes: Episode[]): number => {
  return episodes.findIndex(e => e.id === episode.id)
}

// Tabs components
import * as React from 'react'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import { cn } from '@/lib/utils'

const Tabs = TabsPrimitive.Root

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'inline-flex h-10 items-center justify-center rounded-md bg-gray-800/50 p-1 text-gray-400',
      className
    )}
    {...props}
  />
))
TabsList.displayName = TabsPrimitive.List.displayName

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, disabled, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-red-600 data-[state=active]:text-white data-[state=active]:shadow-sm',
      className
    )}
    disabled={disabled}
    {...props}
  />
))
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      'mt-2 ring-offset-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2',
      className
    )}
    {...props}
  />
))
TabsContent.displayName = TabsPrimitive.Content.displayName

function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`
}