'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { Play, Plus, ChevronRight, ChevronLeft, Tv, Film, Clock, Star, TrendingUp, Sparkles, Check, X, Loader2 } from 'lucide-react'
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
          <Link href={href} className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1 group">
            View all
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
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
        pauseOnHover={true}
        autoScroll={false}
      />
    </section>
  )
}

function HeroSection({ video }: { video: Video }) {
  const [hovered, setHovered] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)

  return (
    <section
      ref={heroRef}
      className="relative min-h-[700px] max-h-[90vh] flex items-end overflow-hidden group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Backdrop with layered effects */}
      <div className="absolute inset-0 z-0">
        {video.backdropUrl && (
          <>
            <Image
              src={video.backdropUrl}
              alt=""
              fill
              className="object-cover transition-all duration-1000 ease-out group-hover:scale-105"
              priority
              sizes="100vw"
              quality={90}
            />
            {/* Base dark gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent" />
            {/* Side fade */}
            <div className="absolute inset-0 bg-gradient-to-r from-gray-950/95 via-gray-950/20 to-transparent" />
            {/* Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            {/* Red accent radial gradient - Netflix style */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse 60% 80% at 15% 90%, rgba(229, 9, 20, 0.25) 0%, transparent 70%)',
              }}
            />
          </>
        )}
      </div>

      {/* Animated particles/subtle texture */}
      <div className="absolute inset-0 z-10 opacity-5 pointer-events-none" style={{
        backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")'
      }} />

      <div className="relative z-20 px-6 pb-16 md:pb-24 lg:pb-32 max-w-7xl mx-auto w-full">
        <div className="max-w-4xl">
          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-2 mb-6 animate-fade-in-up">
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
            <span className="px-3 py-1 text-xs font-bold rounded-full bg-gray-800/80 backdrop-blur-sm text-white border border-gray-700">
              {video.ageRating}
            </span>
            <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-800/80 backdrop-blur-sm text-gray-300 border border-gray-700">
              {video.releaseYear}
            </span>
            {video.isExclusive && (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-red-900/50 text-red-300 border border-red-500/30 flex items-center gap-1 animate-pulse-subtle">
                <Sparkles className="w-3 h-3" />
                StreamFlow Exclusive
              </span>
            )}
            {video.averageRating && video.averageRating >= 90 && (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-yellow-900/50 text-yellow-300 border border-yellow-500/30 flex items-center gap-1">
                <Star className="w-3 h-3 fill-current" />
                {video.averageRating.toFixed(0)}% Match
              </span>
            )}
          </div>

          {/* Title with animated entrance */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl xl:text-9xl font-extrabold text-white mb-4 leading-[1.1] max-w-4xl animate-fade-in-up tracking-tight">
            {video.title}
          </h1>

          {/* Description */}
          {video.description && (
            <p className="text-lg md:text-xl lg:text-2xl text-gray-200 mb-8 max-w-2xl line-clamp-3 animate-fade-in-up delay-100 font-light leading-relaxed">
              {video.description}
            </p>
          )}

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 animate-fade-in-up delay-200">
            <Button
              size="lg"
              className="group w-auto md:w-[220px] justify-center gap-2 bg-white text-black font-semibold rounded-lg hover:bg-gray-100 shadow-2xl shadow-black/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_0_40px_rgba(255,255,255,0.3)]"
              onClick={() => window.location.href = `/watch/${video.slug}`}
            >
              <Play className="w-5 h-5" />
              Play
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="group w-auto md:w-[220px] justify-center gap-2 bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-sm transition-all duration-300 hover:border-white/40 hover:scale-[1.02] active:scale-[0.98]"
              onClick={() => window.location.href = `/watch/${video.slug}`}
            >
              <Plus className="w-5 h-5" />
              My List
            </Button>
          </div>

          {/* Metadata row */}
          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-300 animate-fade-in-up delay-300">
            {video.duration && (
              <span className="flex items-center gap-1.5 hover:text-white transition-colors">
                <Clock className="w-4 h-4 text-gray-400" />
                {Math.floor(video.duration / 60)}h {video.duration % 60}m
              </span>
            )}
            {video.episodes && video.episodes.length > 0 && video.type === 'SERIES' && (
              <span className="flex items-center gap-1.5 hover:text-white transition-colors">
                <Tv className="w-4 h-4 text-gray-400" />
                {Math.max(...video.episodes.map(e => e.seasonNumber))} Season{Math.max(...video.episodes.map(e => e.seasonNumber)) > 1 ? 's' : ''}
              </span>
            )}
            {video.averageRating && video.averageRating > 0 && (
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                {video.averageRating.toFixed(0)}% Match
              </span>
            )}
            {video.category && (
              <span className="text-white font-medium px-3 py-1 bg-white/10 rounded-full backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-colors cursor-default">
                {video.category.name}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bounce-slow opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20">
        <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>

      <style jsx global>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-subtle {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        @keyframes bounce-slow {
          0%, 20%, 50%, 80%, 100% { transform: translateX(-50%) translateY(0); }
          40% { transform: translateX(-50%) translateY(-10px); }
          60% { transform: translateX(-50%) translateY(-5px); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.8s ease-out forwards; opacity: 0; }
        .animate-pulse-subtle { animation: pulse-subtle 2.5s ease-in-out infinite; }
        .animate-bounce-slow { animation: bounce-slow 2.5s infinite; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
      `}</style>
    </section>
  )
}

function HeroPlaceholder() {
  return (
    <section className="relative min-h-[700px] max-h-[90vh] flex items-end overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 70%, rgba(229,9,20,0.3) 0%, transparent 60%), radial-gradient(circle at 70% 30%, rgba(9, 229, 120, 0.15) 0%, transparent 50%)' }} />
        <div className="absolute inset-0" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`, opacity: 0.03 }} />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent" />
      </div>
      <div className="relative z-10 px-6 pb-16 md:pb-24 lg:pb-32 max-w-7xl mx-auto w-full">
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 mb-6 animate-fade-in-up">
            <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
              Original Series
            </span>
            <span className="px-3 py-1 text-xs font-bold rounded-full bg-gray-800/80 backdrop-blur-sm text-white border border-gray-700">
              TV-MA
            </span>
            <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-800/80 backdrop-blur-sm text-gray-300 border border-gray-700">
              2024
            </span>
            <span className="px-3 py-1 text-xs font-medium rounded-full bg-red-900/50 text-red-300 border border-red-500/30 flex items-center gap-1 animate-pulse-subtle">
              <Sparkles className="w-3 h-3" />
              StreamFlow Exclusive
            </span>
            <span className="px-3 py-1 text-xs font-medium rounded-full bg-yellow-900/50 text-yellow-300 border border-yellow-500/30 flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" />
              98% Match
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl xl:text-9xl font-extrabold text-white mb-4 leading-[1.1] max-w-4xl animate-fade-in-up tracking-tight">
            Welcome to StreamFlow
          </h1>

          <p className="text-lg md:text-xl lg:text-2xl text-gray-200 mb-8 max-w-2xl line-clamp-3 animate-fade-in-up delay-100 font-light leading-relaxed">
            Your premium destination for movies, series, and exclusive content.
            Start exploring our library of hand-curated entertainment.
          </p>

          <div className="flex flex-wrap items-center gap-4 animate-fade-in-up delay-200">
            <Button
              size="lg"
              className="group w-auto md:w-[220px] justify-center gap-2 bg-white text-black font-semibold rounded-lg hover:bg-gray-100 shadow-2xl shadow-black/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_0_40px_rgba(255,255,255,0.3)]"
              onClick={() => window.location.href = '/browse'}
            >
              <Play className="w-5 h-5" />
              Browse Library
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="group w-auto md:w-[220px] justify-center gap-2 bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-sm transition-all duration-300 hover:border-white/40 hover:scale-[1.02] active:scale-[0.98]"
              onClick={() => window.location.href = '/auth/signup'}
            >
              <Plus className="w-5 h-5" />
              Get Started
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-300 animate-fade-in-up delay-300">
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              98% Match
            </span>
            <span className="px-3 py-1 bg-white/10 rounded-full backdrop-blur-sm border border-white/10">New Episodes Daily</span>
            <span className="px-3 py-1 bg-white/10 rounded-full backdrop-blur-sm border border-white/10">4K HDR Available</span>
            <span className="px-3 py-1 bg-white/10 rounded-full backdrop-blur-sm border border-white/10">Watch Anywhere</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bounce-slow opacity-60 z-20">
        <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>

      <style jsx global>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-subtle {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        @keyframes bounce-slow {
          0%, 20%, 50%, 80%, 100% { transform: translateX(-50%) translateY(0); }
          40% { transform: translateX(-50%) translateY(-10px); }
          60% { transform: translateX(-50%) translateY(-5px); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.8s ease-out forwards; opacity: 0; }
        .animate-pulse-subtle { animation: pulse-subtle 2.5s ease-in-out infinite; }
        .animate-bounce-slow { animation: bounce-slow 2.5s infinite; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
      `}</style>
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

// Hero Carousel Section for featured content
function HeroCarouselSection({ videos }: { videos: Video[] }) {
  if (videos.length === 0) return null

  return (
    <section className="px-6 py-4">
      <HeroCarousel
        items={videos.map(v => ({
          id: v.id,
          title: v.title,
          description: v.description,
          bannerUrl: v.backdropUrl,
          thumbnailUrl: v.thumbnailUrl,
          ageRating: v.ageRating,
          duration: v.duration,
          type: (v.type === 'SERIES' ? 'SERIES' : 'MOVIE') as 'MOVIE' | 'SERIES',
          seasonCount: v.type === 'SERIES' && v.episodes ? Math.max(...v.episodes.map(e => e.seasonNumber)) : undefined,
          averageRating: v.averageRating,
          slug: v.slug,
          isExclusive: v.isExclusive,
          category: v.category,
          releaseYear: v.releaseYear,
        }))}
      />
    </section>
  )
}

export default function HomePage() {
  const { data: session } = useSession()
  const [heroVideo, setHeroVideo] = useState<Video | null>(null)
  const [featuredVideos, setFeaturedVideos] = useState<Video[]>([])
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
        const [featuredRes, continueRes, trendingRes, moviesRes, seriesRes, originalsRes, categoriesRes] = await Promise.all([
          fetch('/api/videos?featured=true&limit=5'),
          session ? fetch('/api/videos?continueWatching=true&limit=10') : Promise.resolve({ json: () => [] }),
          fetch('/api/videos?trending=true&limit=15'),
          fetch('/api/videos?type=MOVIE&limit=20'),
          fetch('/api/videos?type=SERIES&limit=20'),
          fetch('/api/videos?isExclusive=true&limit=15'),
          fetch('/api/categories'),
        ])

        const featuredData = await featuredRes.json()
        if (featuredData.videos?.length) {
          setHeroVideo(featuredData.videos[0])
          setFeaturedVideos(featuredData.videos.slice(1, 5))
        }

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
        @keyframes pulse-subtle {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        @keyframes bounce-slow {
          0%, 20%, 50%, 80%, 100% { transform: translateX(-50%) translateY(0); }
          40% { transform: translateX(-50%) translateY(-10px); }
          60% { transform: translateX(-50%) translateY(-5px); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out forwards; }
        .animate-pulse-subtle { animation: pulse-subtle 2.5s ease-in-out infinite; }
        .animate-bounce-slow { animation: bounce-slow 2.5s infinite; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>

      {/* Hero Section - Single featured video */}
      {heroVideo ? <HeroSection video={heroVideo} /> : <HeroPlaceholder />}

      {/* Hero Carousel - Additional featured content */}
      {featuredVideos.length > 0 && <HeroCarouselSection videos={featuredVideos} />}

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