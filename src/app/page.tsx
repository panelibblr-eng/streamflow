'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { Play, Plus, ChevronRight, ChevronLeft, Tv, Film, Clock, Star, TrendingUp, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Carousel, HeroCarousel } from '@/components/ui/carousel'
import { VideoCard } from '@/components/ui/video-card'
import { Video, Category } from '@/types/video'
import Image from 'next/image'

interface SectionProps {
  title: string
  videos: Video[]
  variant?: 'default' | 'continue-watching'
  emptyMessage?: string
  showViewAll?: boolean
  href?: string
  category?: Category
}

function Section({ title, videos, variant = 'default', emptyMessage, showViewAll = true, href, category }: SectionProps) {
  const placeholderCards = Array.from({ length: 6 }, (_, i) => i)

  if (videos.length === 0) {
    return (
      <section className="px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">{title}</h2>
        </div>
        <Carousel
          items={placeholderCards}
          renderItem={() => (
            <div className="group relative aspect-[2/3] rounded-xl overflow-hidden bg-gray-900/50 border border-gray-800 hover:border-gray-700 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20">
              <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-gray-950/60 via-transparent to-transparent" />
              <div className="relative z-10 h-full flex flex-col items-center justify-center p-6 text-center">
                <div className="animate-pulse space-y-3">
                  <div className="h-32 w-full bg-gray-800 rounded-lg" />
                  <div className="h-4 w-3/4 bg-gray-800 rounded mx-auto" />
                  <div className="h-3 w-1/2 bg-gray-800 rounded mx-auto" />
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
          )}
          itemsPerView={6}
          gap={16}
          showArrows={true}
        />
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
    <section className="relative min-h-[700px] flex items-end overflow-hidden">
      <div className="absolute inset-0 z-0">
        {video.backdropUrl && (
          <>
            <img
              src={video.backdropUrl}
              alt=""
              className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-transparent to-transparent" />
            <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.8) 100%)' }} />
          </>
        )}
      </div>

      <div className="relative z-10 px-6 pb-20 max-w-7xl mx-auto w-full">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            {video.type === 'SERIES' && (
              <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
                Series
              </span>
            )}
            {video.type === 'MOVIE' && (
              <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
                Movie
              </span>
            )}
            <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
              {video.ageRating}
            </span>
            <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
              {video.releaseYear}
            </span>
            {video.isExclusive && (
              <span className="px-3 py-1 text-xs font-medium bg-red-900/50 text-red-400 rounded-full border border-red-500/50 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Exclusive
              </span>
            )}
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-4 leading-tight animate-fade-in-up">
            {video.title}
          </h1>

          <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-2xl line-clamp-3 animate-fade-in-up delay-100">
            {video.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 animate-fade-in-up delay-200">
            <Button
              size="lg"
              className="group w-auto md:w-[200px] justify-center gap-2 bg-white text-black font-semibold hover:bg-gray-200 shadow-lg shadow-black/50 transition-all duration-300"
              onClick={() => window.location.href = `/watch/${video.slug}`}
            >
              <Play className="w-5 h-5" />
              Play
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="group w-auto md:w-[200px] justify-center gap-2 bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-sm transition-all duration-300"
              onClick={() => window.location.href = `/watch/${video.slug}`}
            >
              <Plus className="w-5 h-5" />
              My List
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-400 animate-fade-in-up delay-300">
            {video.duration && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {video.duration} min
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              {video.rating?.toFixed(1) || '—'}% Match
            </span>
            {video.category && (
              <span className="text-white font-medium">{video.category.name}</span>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function HeroPlaceholder() {
  return (
    <section className="relative min-h-[700px] flex items-end overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(229,9,20,0.4) 0%, transparent 70%)' }} />
        <div className="absolute inset-0" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E") }} opacity="3" />
      </div>
      <div className="relative z-10 px-6 pb-20 max-w-7xl mx-auto w-full">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 mb-4 animate-fade-in-up">
            <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
              Original Series
            </span>
            <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
              TV-MA
            </span>
            <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
              2024
            </span>
            <span className="px-3 py-1 text-xs font-medium bg-red-900/50 text-red-400 rounded-full border border-red-500/50 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Exclusive
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-4 leading-tight animate-fade-in-up">
            Welcome to StreamFlow
          </h1>

          <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-2xl line-clamp-3 animate-fade-in-up delay-100">
            Your premium destination for movies, series, and exclusive content.
            Start exploring our library of hand-curated entertainment.
          </p>

          <div className="flex flex-wrap items-center gap-4 animate-fade-in-up delay-200">
            <Button
              size="lg"
              className="group w-auto md:w-[200px] justify-center gap-2 bg-white text-black font-semibold hover:bg-gray-200 shadow-lg shadow-black/50 transition-all duration-300"
              onClick={() => window.location.href = '/browse'}
            >
              <Play className="w-5 h-5" />
              Browse Library
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="group w-auto md:w-[200px] justify-center gap-2 bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-sm transition-all duration-300"
              onClick={() => window.location.href = '/auth/signup'}
            >
              <Plus className="w-5 h-5" />
              Get Started
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-400 animate-fade-in-up delay-300">
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 text-yellow-400">★</span>
              98% Match
            </span>
            <span>New Episodes Daily</span>
            <span>4K HDR Available</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function CategorySection({ category, videos }: { category: Category; videos: Video[] }) {
  if (videos.length === 0) return null

  return (
    <Section
      title={category.name}
      videos={videos}
      href={`/browse?category=${category.slug}`}
      category={category}
    />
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
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [heroRes, continueRes, trendingRes, moviesRes, seriesRes, originalsRes, categoriesRes] = await Promise.all([
          fetch('/api/videos?featured=true&limit=1'),
          session ? fetch('/api/videos?continueWatching=true&limit=10') : Promise.resolve({ json: () => [] }),
          fetch('/api/videos?trending=true&limit=10'),
          fetch('/api/videos?type=MOVIE&limit=15'),
          fetch('/api/videos?type=SERIES&limit=15'),
          fetch('/api/videos?isExclusive=true&limit=10'),
          fetch('/api/categories'),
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

        const categoriesData = await categoriesRes.json()
        setCategories(categoriesData.categories || [])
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
        <div className="min-h-[700px] flex items-center justify-center">
          <div className="animate-pulse w-full max-w-7xl mx-auto px-6">
            <div className="h-96 bg-gray-900 rounded-lg" />
          </div>
        </div>
        <div className="px-6 py-8 space-y-8">
          {['Continue Watching', 'Trending Now', 'StreamFlow Originals', 'Movies', 'Series', 'Sci-Fi', 'Action', 'Drama'].map((title) => (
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
      <style jsx global>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out forwards; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>
      {heroVideo ? <HeroSection video={heroVideo} /> : <HeroPlaceholder />}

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

        {categories.map((category) => {
          const categoryVideos = [...movies, ...series].filter(
            (v) => v.categoryId === category.id
          ).slice(0, 15)
          return categoryVideos.length > 0 ? (
            <CategorySection key={category.id} category={category} videos={categoryVideos} />
          ) : null
        })}
      </main>
    </div>
  )
}