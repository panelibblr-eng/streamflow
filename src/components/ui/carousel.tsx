'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'

interface CarouselProps<T> {
  items: T[]
  renderItem: (item: T, index: number) => React.ReactNode
  itemsPerView?: number
  gap?: number
  className?: string
  showArrows?: boolean
  autoScroll?: boolean
  autoScrollInterval?: number
}

export function Carousel<T>({
  items,
  renderItem,
  itemsPerView = 6,
  gap = 16,
  className,
  showArrows = true,
  autoScroll = false,
  autoScrollInterval = 5000,
}: CarouselProps<T>) {
  const [scrollPosition, setScrollPosition] = React.useState(0)
  const [isHovering, setIsHovering] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const itemsRef = React.useRef<HTMLDivElement>(null)

  const scrollLeft = () => {
    const container = containerRef.current
    if (!container) return
    const itemWidth = container.offsetWidth / itemsPerView
    container.scrollBy({ left: -itemWidth * 2, behavior: 'smooth' })
  }

  const scrollRight = () => {
    const container = containerRef.current
    if (!container) return
    const itemWidth = container.offsetWidth / itemsPerView
    container.scrollBy({ left: itemWidth * 2, behavior: 'smooth' })
  }

  const handleScroll = () => {
    const container = containerRef.current
    if (container) setScrollPosition(container.scrollLeft)
  }

  React.useEffect(() => {
    if (!autoScroll) return
    const container = containerRef.current
    if (!container) return

    const interval = setInterval(() => {
      if (!isHovering) {
        if (container.scrollLeft + container.offsetWidth >= container.scrollWidth - 10) {
          container.scrollTo({ left: 0, behavior: 'smooth' })
        } else {
          container.scrollBy({ left: container.offsetWidth / itemsPerView * 2, behavior: 'smooth' })
        }
      }
    }, autoScrollInterval)

    return () => clearInterval(interval)
  }, [autoScroll, autoScrollInterval, itemsPerView, isHovering])

  const canScrollLeft = scrollPosition > 10
  const canScrollRight = containerRef.current
    ? scrollPosition + containerRef.current.offsetWidth < containerRef.current.scrollWidth - 10
    : false

  return (
    <div
      className={cn('relative group', className)}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div
        ref={containerRef}
        className="overflow-x-auto scrollbar-hide pb-4 -mb-4"
        onScroll={handleScroll}
      >
        <div
          ref={itemsRef}
          className="flex gap-4"
          style={{ gap: `${gap}px` }}
          role="list"
        >
          {items.map((item, index) => (
            <div
              key={index}
              className="flex-shrink-0"
              style={{ width: `calc((100% - ${gap * (itemsPerView - 1)}px) / ${itemsPerView})` }}
              role="listitem"
            >
              {renderItem(item, index)}
            </div>
          ))}
        </div>
      </div>

      {showArrows && canScrollLeft && (
        <button
          onClick={scrollLeft}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 p-3 rounded-full bg-black/70 backdrop-blur-sm text-white hover:bg-black/90 transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110 focus:opacity-100 focus:scale-110"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>
      )}

      {showArrows && canScrollRight && (
        <button
          onClick={scrollRight}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 p-3 rounded-full bg-black/70 backdrop-blur-sm text-white hover:bg-black/90 transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110 focus:opacity-100 focus:scale-110"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-7 h-7" />
        </button>
      )}

      {/* Gradient overlays */}
      {showArrows && (
        <>
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-gray-950 via-gray-950/50 to-transparent pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-gray-950 via-gray-950/50 to-transparent pointer-events-none" />
        </>
      )}
    </div>
  )
}

interface HeroCarouselProps {
  items: Array<{
    id: string
    title: string
    description?: string
    bannerUrl?: string
    thumbnailUrl?: string
    ageRating?: string
    duration?: number
    type?: 'MOVIE' | 'SERIES'
    seasonCount?: number
    averageRating?: number
    slug: string
    isExclusive?: boolean
    category?: { name: string }
    releaseYear?: number
  }>
  className?: string
}

export function HeroCarousel({ items, className }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [hovered, setHovered] = React.useState(false)

  React.useEffect(() => {
    const interval = setInterval(() => {
      if (!hovered) {
        setActiveIndex((prev) => (prev + 1) % items.length)
      }
    }, 8000)
    return () => clearInterval(interval)
  }, [hovered, items.length])

  return (
    <div className={cn('relative aspect-[21/9] max-h-[90vh] overflow-hidden rounded-2xl', className)}>
      {items.map((item, index) => (
        <div
          key={item.id}
          className={cn(
            'absolute inset-0 transition-opacity duration-1000 ease-in-out',
            index === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/30 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-transparent to-transparent z-10" />
          <Image
            src={item.bannerUrl || item.thumbnailUrl || '/hero-placeholder.jpg'}
            alt={item.title}
            fill
            className="object-cover transition-all duration-1000 ease-in-out"
            priority={index === 0}
            sizes="100vw"
            quality={90}
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 lg:p-16 z-20 max-w-5xl mx-auto w-full">
            <div className="flex flex-wrap items-center gap-2 mb-6 animate-fade-in-up">
              {item.type === 'SERIES' && (
                <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
                  Series
                </span>
              )}
              {item.type === 'MOVIE' && (
                <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
                  Movie
                </span>
              )}
              {item.ageRating && (
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-gray-800/80 backdrop-blur-sm text-white border border-gray-700">
                  {item.ageRating}
                </span>
              )}
              {item.releaseYear && (
                <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-800/80 backdrop-blur-sm text-gray-300 border border-gray-700">
                  {item.releaseYear}
                </span>
              )}
              {item.isExclusive && (
                <span className="px-3 py-1 text-xs font-medium rounded-full bg-red-900/50 text-red-300 border border-red-500/30 flex items-center gap-1">
                  <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  Exclusive
                </span>
              )}
            </div>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-4 leading-tight max-w-3xl animate-fade-in-up delay-100">
              {item.title}
            </h1>
            {item.description && (
              <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-2xl line-clamp-3 animate-fade-in-up delay-200">
                {item.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 animate-fade-in-up delay-300">
              <button
                onClick={() => window.location.href = `/watch/${item.slug}`}
                className="px-8 py-3.5 bg-white text-black font-semibold rounded-lg hover:bg-gray-200 transition-all duration-200 text-lg flex items-center gap-2 shadow-lg shadow-black/50 hover:shadow-xl hover:shadow-black/60"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                Play
              </button>
              <button
                onClick={() => window.location.href = `/watch/${item.slug}`}
                className="px-8 py-3.5 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-lg hover:bg-white/20 transition-all duration-200 text-lg flex items-center gap-2 border border-white/20"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
                More Info
              </button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-400 animate-fade-in-up delay-400">
              {item.duration && (
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  {Math.floor(item.duration / 60)}h {item.duration % 60}m
                </span>
              )}
              {item.averageRating && item.averageRating > 0 && (
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-yellow-400 fill-yellow-400" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  {item.averageRating.toFixed(1)}% Match
                </span>
              )}
              {item.category && (
                <span className="text-white font-medium">{item.category.name}</span>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Indicators */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-20">
        {items.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className={cn(
              'w-2.5 h-2.5 rounded-full transition-all duration-300',
              index === activeIndex
                ? 'bg-white w-10'
                : 'bg-white/50 hover:bg-white/75'
            )}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === activeIndex ? 'true' : 'false'}
          />
        ))}
      </div>

      <style jsx global>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.7s ease-out forwards; opacity: 0; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .delay-400 { animation-delay: 400ms; }
      `}</style>
    </div>
  )
}