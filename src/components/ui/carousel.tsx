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
  pauseOnHover?: boolean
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
  pauseOnHover = true,
}: CarouselProps<T>) {
  const [scrollPosition, setScrollPosition] = React.useState(0)
  const [isHovering, setIsHovering] = React.useState(false)
  const [isDragging, setIsDragging] = React.useState(false)
  const [dragStart, setDragStart] = React.useState<{ x: number; scrollLeft: number } | null>(null)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const itemsRef = React.useRef<HTMLDivElement>(null)
  const scrollTimeoutRef = React.useRef<NodeJS.Timeout | null>(null)

  const scrollLeft = () => {
    const container = containerRef.current
    if (!container) return
    const itemWidth = container.offsetWidth / itemsPerView
    container.scrollBy({ left: -itemWidth * 2.5, behavior: 'smooth' })
  }

  const scrollRight = () => {
    const container = containerRef.current
    if (!container) return
    const itemWidth = container.offsetWidth / itemsPerView
    container.scrollBy({ left: itemWidth * 2.5, behavior: 'smooth' })
  }

  const handleScroll = () => {
    const container = containerRef.current
    if (container) setScrollPosition(container.scrollLeft)
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    const container = containerRef.current
    if (!container) return
    setIsDragging(true)
    setDragStart({ x: e.clientX, scrollLeft: container.scrollLeft })
    container.style.cursor = 'grabbing'
    container.style.scrollBehavior = 'auto'
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !dragStart) return
    const container = containerRef.current
    if (!container) return
    const walk = (e.clientX - dragStart.x) * 1.5
    container.scrollLeft = dragStart.scrollLeft - walk
  }

  const handleMouseUp = () => {
    const container = containerRef.current
    if (container) {
      container.style.cursor = 'grab'
      container.style.scrollBehavior = 'smooth'
    }
    setIsDragging(false)
    setDragStart(null)
  }

  // Enhanced auto-scroll with pause on hover and smoother looping
  React.useEffect(() => {
    if (!autoScroll) return
    const container = containerRef.current
    if (!container) return

    const interval = setInterval(() => {
      const shouldPause = pauseOnHover && (isHovering || isDragging)
      if (shouldPause) return

      const maxScroll = container.scrollWidth - container.offsetWidth
      const threshold = 10

      if (container.scrollLeft + container.offsetWidth >= maxScroll - threshold) {
        // Smooth loop back to start
        container.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        container.scrollBy({
          left: container.offsetWidth / itemsPerView * 2.5,
          behavior: 'smooth'
        })
      }
    }, autoScrollInterval)

    return () => clearInterval(interval)
  }, [autoScroll, autoScrollInterval, itemsPerView, isHovering, isDragging, pauseOnHover])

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
        className="overflow-x-auto scrollbar-hide pb-4 -mb-4 cursor-grab active:cursor-grabbing"
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={(e) => {
          const container = containerRef.current
          if (!container) return
          setDragStart({ x: e.touches[0].clientX, scrollLeft: container.scrollLeft })
        }}
        onTouchMove={(e) => {
          if (!dragStart) return
          const container = containerRef.current
          if (!container) return
          const walk = (e.touches[0].clientX - dragStart.x) * 1.5
          container.scrollLeft = dragStart.scrollLeft - walk
        }}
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
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 p-3 rounded-full bg-black/70 backdrop-blur-sm text-white hover:bg-black/90 transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110 focus:opacity-100 focus:scale-110 shadow-2xl shadow-black/50"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>
      )}

      {showArrows && canScrollRight && (
        <button
          onClick={scrollRight}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 p-3 rounded-full bg-black/70 backdrop-blur-sm text-white hover:bg-black/90 transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110 focus:opacity-100 focus:scale-110 shadow-2xl shadow-black/50"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-7 h-7" />
        </button>
      )}

      {/* Enhanced gradient overlays - wider and more visible */}
      {showArrows && (
        <>
          <div className="absolute left-0 top-0 bottom-0 w-48 bg-gradient-to-r from-gray-950 via-gray-950/80 to-transparent pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-48 bg-gradient-to-l from-gray-950 via-gray-950/80 to-transparent pointer-events-none" />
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
  const [isTransitioning, setIsTransitioning] = React.useState(false)
  const heroRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const interval = setInterval(() => {
      if (!hovered && !isTransitioning) {
        setIsTransitioning(true)
        setActiveIndex((prev) => (prev + 1) % items.length)
        setTimeout(() => setIsTransitioning(false), 1000)
      }
    }, 8000)
    return () => clearInterval(interval)
  }, [hovered, items.length, isTransitioning])

  const currentItem = items[activeIndex]

  return (
    <div
      ref={heroRef}
      className={cn('relative aspect-[21/9] max-h-[90vh] min-h-[600px] overflow-hidden rounded-2xl', className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Background layers with parallax effect */}
      {items.map((item, index) => (
        <div
          key={item.id}
          className={cn(
            'absolute inset-0 transition-all duration-1000 ease-in-out will-change-transform',
            index === activeIndex
              ? 'opacity-100 z-10 scale-100'
              : 'opacity-0 z-0 scale-105'
          )}
          style={{
            transform: index === activeIndex ? 'translateX(0)' : 'translateX(20px)',
          }}
        >
          <Image
            src={item.bannerUrl || item.thumbnailUrl || '/placeholder-movie.jpg'}
            alt={item.title}
            fill
            className="object-cover"
            priority={index === 0}
            sizes="100vw"
            quality={90}
          />
        </div>
      ))}

      {/* Multi-layer gradients for depth */}
      <div className="absolute inset-0 z-20 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent" />
      <div className="absolute inset-0 z-20 bg-gradient-to-r from-gray-950/95 via-gray-950/30 to-transparent" />
      {/* Radial highlight on current hero */}
      <div
        className="absolute inset-0 z-20 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at 20% 80%, rgba(229, 9, 20, 0.15) 0%, transparent 70%)',
        }}
      />

      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 lg:p-16 z-30 max-w-6xl mx-auto w-full">
        <div className="flex flex-wrap items-center gap-2 mb-6 animate-fade-in-up">
          {currentItem.type === 'SERIES' && (
            <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
              Series
            </span>
          )}
          {currentItem.type === 'MOVIE' && (
            <span className="px-3 py-1 text-xs font-medium bg-gray-800/80 backdrop-blur-sm text-gray-300 rounded-full border border-gray-700">
              Movie
            </span>
          )}
          {currentItem.ageRating && (
            <span className="px-3 py-1 text-xs font-bold rounded-full bg-gray-800/80 backdrop-blur-sm text-white border border-gray-700">
              {currentItem.ageRating}
            </span>
          )}
          {currentItem.releaseYear && (
            <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-800/80 backdrop-blur-sm text-gray-300 border border-gray-700">
              {currentItem.releaseYear}
            </span>
          )}
          {currentItem.isExclusive && (
            <span className="px-3 py-1 text-xs font-medium rounded-full bg-red-900/50 text-red-300 border border-red-500/30 flex items-center gap-1 animate-pulse-subtle">
              <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              StreamFlow Exclusive
            </span>
          )}
        </div>
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-white mb-4 leading-tight max-w-3xl animate-fade-in-up delay-100 tracking-tight">
          {currentItem.title}
        </h1>
        {currentItem.description && (
          <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl line-clamp-3 animate-fade-in-up delay-200 font-light leading-relaxed">
            {currentItem.description}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4 animate-fade-in-up delay-300">
          <button
            onClick={() => window.location.href = `/watch/${currentItem.slug}`}
            className="px-8 py-3.5 bg-white text-black font-semibold rounded-lg hover:bg-gray-100 transition-all duration-200 text-lg flex items-center gap-2 shadow-2xl shadow-black/50 hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:scale-[1.02] active:scale-[0.98]"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            Play
          </button>
          <button
            onClick={() => window.location.href = `/watch/${currentItem.slug}`}
            className="px-8 py-3.5 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-lg hover:bg-white/20 transition-all duration-200 text-lg flex items-center gap-2 border border-white/20 hover:border-white/30 hover:scale-[1.02] active:scale-[0.98]"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
            More Info
          </button>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-300 animate-fade-in-up delay-400">
          {currentItem.duration && (
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              {Math.floor(currentItem.duration / 60)}h {currentItem.duration % 60}m
            </span>
          )}
          {currentItem.seasonCount && currentItem.type === 'SERIES' && (
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              {currentItem.seasonCount} Season{currentItem.seasonCount > 1 ? 's' : ''}
            </span>
          )}
          {currentItem.averageRating && currentItem.averageRating > 0 && (
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-yellow-400 fill-yellow-400" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              {currentItem.averageRating.toFixed(0)}% Match
            </span>
          )}
          {currentItem.category && (
            <span className="text-white font-medium px-3 py-1 bg-white/10 rounded-full backdrop-blur-sm border border-white/10">
              {currentItem.category.name}
            </span>
          )}
        </div>
      </div>

      {/* Enhanced Indicators with preview on hover */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-30">
        {items.map((item, index) => (
          <button
            key={item.id}
            onClick={() => {
              setIsTransitioning(true)
              setActiveIndex(index)
              setTimeout(() => setIsTransitioning(false), 1000)
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className={cn(
              'relative w-2.5 h-2.5 rounded-full transition-all duration-300',
              index === activeIndex
                ? 'bg-white w-10'
                : 'bg-white/40 hover:bg-white/70 hover:scale-125'
            )}
            aria-label={`Go to ${item.title}`}
            aria-current={index === activeIndex ? 'true' : 'false'}
          >
            {index !== activeIndex && (
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <img
                  src={item.thumbnailUrl || item.bannerUrl || '/placeholder-movie.jpg'}
                  alt={item.title}
                  className="w-48 h-27 rounded-lg shadow-2xl object-cover border border-white/10"
                />
              </div>
            )}
          </button>
        ))}
      </div>

      <style jsx global>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-subtle {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .animate-fade-in-up { animation: fade-in-up 0.8s ease-out forwards; opacity: 0; }
        .animate-pulse-subtle { animation: pulse-subtle 2s ease-in-out infinite; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .delay-400 { animation-delay: 400ms; }
      `}</style>
    </div>
  )
}