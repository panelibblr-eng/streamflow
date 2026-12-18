'use client'

import * as React from 'react'
import Image from 'next/image'
import { cn, formatDuration, formatRelativeTime } from '@/lib/utils'
import { Play, Clock, Bookmark, BookmarkCheck } from 'lucide-react'

interface VideoCardProps {
  video: {
    id: string
    title: string
    slug: string
    thumbnailUrl?: string
    bannerUrl?: string
    duration?: number
    progress?: number
    completed?: boolean
    ageRating?: string
    isSeries?: boolean
    seasonCount?: number
    episodeCount?: number
    averageRating?: number
    isFavorite?: boolean
  }
  onFavoriteToggle?: (videoId: string) => void
  className?: string
  priority?: boolean
  variant?: 'default' | 'continue-watching'
  size?: string
  onPlay?: () => void
}

export function VideoCard({
  video,
  onFavoriteToggle,
  className,
  priority = false,
  variant = 'default',
}: VideoCardProps) {
  const [hovered, setHovered] = React.useState(false)
  const [showPreview, setShowPreview] = React.useState(false)

  const {
    id,
    title,
    slug,
    thumbnailUrl,
    bannerUrl,
    duration,
    progress,
    completed,
    ageRating,
    isSeries,
    seasonCount,
    episodeCount,
    averageRating,
    isFavorite,
  } = video

  const imageUrl = bannerUrl || thumbnailUrl || `/placeholder-${isSeries ? 'series' : 'movie'}.jpg`

  const progressPercent = progress && duration ? (progress / duration) * 100 : 0

  return (
    <article
      className={cn(
        'group relative cursor-pointer',
        className
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-800">
        <Image
          src={imageUrl}
          alt={title}
          fill
          className={cn(
            'object-cover transition-all duration-500',
            'group-hover:scale-105',
            hovered ? 'scale-105' : 'scale-100'
          )}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          priority={priority}
          placeholder="blur"
          blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        />

        {/* Progress bar */}
        {(progress || completed) && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-600">
            <div
              className="h-full bg-netflix-red transition-all duration-300"
              style={{ width: completed ? '100%' : `${progressPercent}%` }}
            />
          </div>
        )}

        {/* Hover overlay */}
        {hovered && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex items-end p-4">
            <div className="w-full flex items-center gap-3">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  window.location.href = `/watch/${slug}`
                }}
                className="flex-1 py-3 bg-netflix-red text-white font-semibold rounded-lg hover:bg-netflix-darkred transition-colors flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5" />
                {progress && !completed ? 'Continue Watching' : 'Play'}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onFavoriteToggle?.(id)
                }}
                className="p-3 bg-gray-800/80 backdrop-blur-sm rounded-lg text-white hover:bg-gray-700 transition-colors"
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                {isFavorite ? (
                  <BookmarkCheck className="w-6 h-6 fill-white" />
                ) : (
                  <Bookmark className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Age rating badge */}
        {ageRating && (
          <div className="absolute top-2 left-2 px-1.5 py-0.5 text-xs font-bold rounded bg-black/80 backdrop-blur-sm text-white">
            {ageRating}
          </div>
        )}

        {/* Series badge */}
        {isSeries && seasonCount && (
          <div className="absolute top-2 right-2 px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-white">
            {seasonCount} Season{seasonCount > 1 ? 's' : ''}
          </div>
        )}

        {/* Episode count for series */}
        {isSeries && episodeCount && !seasonCount && (
          <div className="absolute bottom-2 right-2 px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-white">
            {episodeCount} Ep{episodeCount > 1 ? 's' : ''}
          </div>
        )}

        {/* Duration for movies */}
        {!isSeries && duration && (
          <div className="absolute bottom-2 right-2 px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-white flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDuration(duration)}
          </div>
        )}

        {/* Rating */}
        {averageRating && averageRating > 0 && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-yellow-400">
            <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            {averageRating.toFixed(1)}
          </div>
        )}
      </div>

      <div className="mt-3">
        <h3 className="font-medium text-white truncate group-hover:text-netflix-red transition-colors">
          {title}
        </h3>
        {isSeries && seasonCount && (
          <p className="text-xs text-gray-400 mt-1">{seasonCount} Season{seasonCount > 1 ? 's' : ''}</p>
        )}
      </div>
    </article>
  )
}

interface ContinueWatchingCardProps {
  id: string
  title: string
  slug: string
  thumbnailUrl?: string
  bannerUrl?: string
  duration?: number
  progress: number
  completed?: boolean
  ageRating?: string
  isSeries?: boolean
  episodeTitle?: string
  seasonNumber?: number
  episodeNumber?: number
  lastWatchedAt: Date | string
  onRemove?: (videoId: string) => void
  className?: string
}

export function ContinueWatchingCard({
  id,
  title,
  slug,
  thumbnailUrl,
  bannerUrl,
  duration,
  progress,
  completed,
  ageRating,
  isSeries,
  episodeTitle,
  seasonNumber,
  episodeNumber,
  lastWatchedAt,
  onRemove,
  className,
}: ContinueWatchingCardProps) {
  const [hovered, setHovered] = React.useState(false)

  const imageUrl = bannerUrl || thumbnailUrl || '/placeholder-series.jpg'
  const progressPercent = duration ? (progress / duration) * 100 : 0

  return (
    <article
      className={cn(
        'relative cursor-pointer group w-48 sm:w-56 md:w-64 lg:w-72 xl:w-80 flex-shrink-0',
        className
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-800">
        <Image
          src={imageUrl}
          alt={title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="200px"
          placeholder="blur"
          blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        />

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-600">
          <div
            className="h-full bg-netflix-red transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Hover actions */}
        {hovered && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex items-end p-3">
            <div className="w-full flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  window.location.href = `/watch/${slug}`
                }}
                className="flex-1 py-2 bg-netflix-red text-white font-medium rounded hover:bg-netflix-darkred transition-colors text-sm flex items-center justify-center gap-1.5"
              >
                <Play className="w-4 h-4" />
                Continue
              </button>
              {onRemove && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemove(id)
                  }}
                  className="p-2 bg-gray-800/80 backdrop-blur-sm rounded text-white hover:bg-gray-700 transition-colors"
                  aria-label="Remove from continue watching"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Age rating */}
        {ageRating && (
          <div className="absolute top-1 left-1 px-1 py-0.5 text-[10px] font-bold rounded bg-black/80 text-white">
            {ageRating}
          </div>
        )}

        {/* Series episode indicator */}
        {isSeries && seasonNumber && episodeNumber && (
          <div className="absolute top-1 right-1 px-1.5 py-0.5 text-[10px] font-medium rounded bg-black/80 text-white">
            S{seasonNumber}E{episodeNumber}
          </div>
        )}
      </div>

      <div className="mt-2 min-h-[40px]">
        <h3 className="font-medium text-white truncate group-hover:text-netflix-red transition-colors text-sm">
          {title}
        </h3>
        {episodeTitle && (
          <p className="text-xs text-gray-400 truncate mt-0.5">{episodeTitle}</p>
        )}
        <p className="text-[10px] text-gray-500 mt-1">{formatRelativeTime(lastWatchedAt)}</p>
      </div>
    </article>
  )
}