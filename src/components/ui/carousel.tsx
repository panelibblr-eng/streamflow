'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'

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
      if (container.scrollLeft + container.offsetWidth >= container.scrollWidth - 10) {
        container.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        container.scrollBy({ left: container.offsetWidth / itemsPerView * 2, behavior: 'smooth' })
      }
    }, autoScrollInterval)

    return () => clearInterval(interval)
  }, [autoScroll, autoScrollInterval, itemsPerView])

  const canScrollLeft = scrollPosition > 10
  const canScrollRight = containerRef.current
    ? scrollPosition + containerRef.current.offsetWidth < containerRef.current.scrollWidth - 10
    : false

  return (
    <div className={cn('relative', className)}>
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
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 p-2 rounded-full bg-black/70 text-white hover:bg-black/90 transition-colors opacity-0 group-hover:opacity-100"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {showArrows && canScrollRight && (
        <button
          onClick={scrollRight}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 p-2 rounded-full bg-black/70 text-white hover:bg-black/90 transition-colors opacity-0 group-hover:opacity-100"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Gradient overlays */}
      {showArrows && (
        <>
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-gray-900 to-transparent pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-gray-900 to-transparent pointer-events-none" />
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
    isSeries?: boolean
    seasonCount?: number
    averageRating?: number
    slug: string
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
    }, 7000)
    return () => clearInterval(interval)
  }, [hovered, items.length])

  const activeItem = items[activeIndex]

  return (
    <div className={cn('relative aspect-[21/9] max-h-[90vh] overflow-hidden rounded-xl', className)}>
      {items.map((item, index) => (
        <div
          key={item.id}
          className={cn(
            'absolute inset-0 transition-opacity duration-700',
            index === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent z-10" />
          <Image
            src={item.bannerUrl || item.thumbnailUrl || '/hero-placeholder.jpg'}
            alt={item.title}
            fill
            className="object-cover"
            priority={index === 0}
            sizes="100vw"
          />
          <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16 z-20 max-w-4xl mx-auto">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {item.ageRating && (
                <span className="px-2 py-0.5 text-xs font-bold rounded bg-white/20 backdrop-blur-sm text-white">
                  {item.ageRating}
                </span>
              )}
              {item.isSeries && item.seasonCount && (
                <span className="px-2 py-0.5 text-xs font-medium rounded bg-white/20 backdrop-blur-sm text-white">
                  {item.seasonCount} Seasons
                </span>
              )}
              {!item.isSeries && item.duration && (
                <span className="px-2 py-0.5 text-xs font-medium rounded bg-white/20 backdrop-blur-sm text-white flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  {Math.floor(item.duration / 60)}h {item.duration % 60}m
                </span>
              )}
              {item.averageRating && item.averageRating > 0 && (
                <span className="px-2 py-0.5 text-xs font-medium rounded bg-yellow-500 text-black flex items-center gap-1">
                  <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  {item.averageRating.toFixed(1)}
                </span>
              )}
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-white mb-4 max-w-3xl">
              {item.title}
            </h1>
            {item.description && (
              <p className="text-lg md:text-xl text-gray-300 mb-6 max-w-2xl line-clamp-3">
                {item.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4">
              <button className="px-8 py-3 bg-white text-black font-semibold rounded-lg hover:bg-gray-200 transition-colors text-lg flex items-center gap-2">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                Play
              </button>
              <button className="px-8 py-3 bg-gray-700/50 backdrop-blur-sm text-white font-semibold rounded-lg hover:bg-gray-600/70 transition-colors text-lg flex items-center gap-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
                More Info
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {items.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className={cn(
              'w-3 h-3 rounded-full transition-all duration-300',
              index === activeIndex
                ? 'bg-white w-8'
                : 'bg-white/50 hover:bg-white/75'
            )}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === activeIndex ? 'true' : 'false'}
          />
        ))}
      </div>
    </div>
  )
}

import Image from 'next/image'