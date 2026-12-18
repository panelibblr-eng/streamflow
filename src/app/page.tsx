'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { Play, Plus, ChevronRight, ChevronLeft, Tv, Film, Clock, Star, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Carousel, HeroCarousel } from '@/components/ui/carousel'
import { VideoCard } from '@/components/ui/video-card'
import { Video } from '@/types/video'

interface SectionProps {
  title: string
  videos: Video[]
  variant?: 'default' | 'continue-watching'
  emptyMessage?: string
  showViewAll?: boolean
  href?: string
}

function Section({ title, videos, variant = 'default', emptyMessage, showViewAll = true, href }: SectionProps) {
  if (videos.length === 0) {
    return (
      <section className="px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">{title}</h2>
        </div>
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="py-12 text-center text-gray-400">
            {emptyMessage || `No ${title.toLowerCase()} available yet`}
          </CardContent>
        </Card>
      </section>
    )
  }

  return (
    <section className="px-6 py-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        {showViewAll && href && (
          <Link href={href} className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1">
            View all
            <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>
      <Carousel
        items={videos}
        renderItem={(video) => (
          <VideoCard
            video={video}
            variant={variant}
            size="medium"
            onPlay={() => window.location.href = `/watch/${video.slug}`}
          />
        )}
      />
    </section>
  )
}

function HeroSection({ video }: { video: Video }) {
  const [hovered, setHovered] = useState(false)

  return (
    <section className="relative min-h-[600px] flex items-end">
      <div className="absolute inset-0 z-0">
        {video.backdropUrl && (
          <img
            src={video.backdropUrl}
            alt=""
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950/80 via-transparent to-transparent" />
      </div>

      <div className="relative z-10 px-6 pb-20 max-w-7xl mx-auto w-full">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            {video.type === 'SERIES' && (
              <span className="px-2 py-1 text-xs font-medium bg-gray-800 text-gray-300 rounded">
                Series
              </span>
            )}
            {video.type === 'MOVIE' && (
              <span className="px-2 py-1 text-xs font-medium bg-gray-800 text-gray-300 rounded">
                Movie
              </span>
            )}
            <span className="px-2 py-1 text-xs font-medium bg-gray-800 text-gray-300 rounded">
              {video.ageRating}
            </span>
            <span className="px-2 py-1 text-xs font-medium bg-gray-800 text-gray-300 rounded">
              {video.releaseYear}
            </span>
            {video.isExclusive && (
              <span className="px-2 py-1 text-xs font-medium bg-red-900/30 text-red-400 rounded border border-red-500/30">
                Exclusive
              </span>
            )}
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 leading-tight">
            {video.title}
          </h1>

          <p className="text-lg md:text-xl text-gray-300 mb-6 max-w-2xl line-clamp-3">
            {video.description}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Button
              size="lg"
              className="group w-auto md:w-[200px] justify-center gap-2"
              onClick={() => window.location.href = `/watch/${video.slug}`}
            >
              <Play className="w-5 h-5" />
              Play
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="group w-auto md:w-[200px] justify-center gap-2 bg-white/10 hover:bg-white/20 border-white/20 text-white"
              onClick={() => window.location.href = `/watch/${video.slug}`}
            >
              <Plus className="w-5 h-5" />
              My List
            </Button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-gray-400">
            {video.duration && (
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {video.duration}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              {video.rating?.toFixed(1) || '—'}%
            </span>
            {video.category && (
              <span>{video.category.name}</span>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  const { data: session } = useSession()
  const [heroVideo, setHeroVideo] = useState<Video | null>(null)
  const [continueWatching, setContinueWatching] = useState<Video[]>([])
  const [trendingNow, setTrendingNow] = useState<Video[]>([])
  const [movies, setMovies] = useState<Video[]>([])
  const [series, setSeries] = useState<Video[]>([])
  const [originals, setOriginals] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [heroRes, continueRes, trendingRes, moviesRes, seriesRes, originalsRes] = await Promise.all([
          fetch('/api/videos?featured=true&limit=1'),
          session ? fetch('/api/videos?continueWatching=true&limit=10') : Promise.resolve({ json: () => [] }),
          fetch('/api/videos?trending=true&limit=10'),
          fetch('/api/videos?type=MOVIE&limit=15'),
          fetch('/api/videos?type=SERIES&limit=15'),
          fetch('/api/videos?isExclusive=true&limit=10'),
        ])

        const heroData = await heroRes.json()
        if (heroData.videos?.length) setHeroVideo(heroData.videos[0])

        if (session) {
          const continueData = await continueRes.json()
          setContinueWatching(continueData.videos || [])
        }

        const trendingData = await trendingRes.json()
        setTrendingNow(trendingData.videos || [])

        const moviesData = await moviesRes.json()
        setMovies(moviesData.videos || [])

        const seriesData = await seriesRes.json()
        setSeries(seriesData.videos || [])

        const originalsData = await originalsRes.json()
        setOriginals(originalsData.videos || [])
      } catch (error) {
        console.error('Failed to fetch home data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [session])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950">
        <div className="min-h-[600px] flex items-center justify-center">
          <div className="animate-pulse w-full max-w-7xl mx-auto px-6">
            <div className="h-96 bg-gray-900 rounded-lg" />
          </div>
        </div>
        <div className="px-6 py-8 space-y-8">
          {['Continue Watching', 'Trending Now', 'Movies', 'Series', 'StreamFlow Originals'].map((title) => (
            <section key={title} className="animate-pulse">
              <h2 className="text-xl font-bold text-white mb-4 h-6 bg-gray-900 w-48 rounded" />
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-gray-900 rounded-lg aspect-[2/3]" />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {heroVideo && <HeroSection video={heroVideo} />}

      <main className="max-w-7xl mx-auto py-8">
        {session && continueWatching.length > 0 && (
          <Section
            title="Continue Watching"
            videos={continueWatching}
            variant="continue-watching"
            emptyMessage="Start watching something to see it here"
            showViewAll={false}
          />
        )}

        <Section
          title="Trending Now"
          videos={trendingNow}
          href="/browse?trending=true"
        />

        <Section
          title="StreamFlow Originals"
          videos={originals}
          href="/browse?exclusive=true"
        />

        <Section
          title="Movies"
          videos={movies}
          href="/browse?type=MOVIE"
        />

        <Section
          title="Series"
          videos={series}
          href="/browse?type=SERIES"
        />
      </main>
    </div>
  )
}