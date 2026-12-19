'use client'

import * as React from 'react'
import Image from 'next/image'
import { cn, formatDuration, formatRelativeTime } from '@/lib/utils'
import { Play, Clock, Bookmark, BookmarkCheck, Star, Tv, Film } from 'lucide-react'

interface VideoCardProps {
  video: {
    id: string
    title: string
    slug: string
    thumbnailUrl?: string
    bannerUrl?: string
    backdropUrl?: string
    duration?: number
    progress?: number
    completed?: boolean
    ageRating?: string
    type?: 'MOVIE' | 'SERIES'
    seasonCount?: number
    episodeCount?: number
    averageRating?: number
    isFavorite?: boolean
    isExclusive?: boolean
    category?: { name: string; slug: string }
    releaseYear?: number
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

  const {
    id,
    title,
    slug,
    thumbnailUrl,
    bannerUrl,
    backdropUrl,
    duration,
    progress,
    completed,
    ageRating,
    type,
    seasonCount,
    episodeCount,
    averageRating,
    isFavorite,
    isExclusive,
  } = video

  const isSeries = type === 'SERIES'
  const imageUrl = backdropUrl || bannerUrl || thumbnailUrl || `/placeholder-${isSeries ? 'series' : 'movie'}.jpg`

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
      <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-800 shadow-lg shadow-black/20 transition-all duration-300 group-hover:shadow-xl group-hover:shadow-black/40">
        <Image
          src={imageUrl}
          alt={title}
          fill
          className={cn(
            'object-cover transition-all duration-700',
            'group-hover:scale-110',
            hovered ? 'scale-110' : 'scale-100'
          )}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          priority={priority}
          placeholder="blur"
          blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Progress bar */}
        {(progress || completed) && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-600/50 group-hover:bg-gray-600 transition-colors">
            <div
              className="h-full bg-netflix-red transition-all duration-500 ease-out"
              style={{ width: completed ? '100%' : `${progressPercent}%` }}
            />
          </div>
        )}

        {/* Hover overlay with actions */}
        {hovered && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent flex items-end p-4 pb-6">
            <div className="w-full flex items-center gap-3">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  window.location.href = `/watch/${slug}`
                }}
                className="flex-1 py-3.5 bg-netflix-red text-white font-semibold rounded-lg hover:bg-netflix-darkred transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 hover:shadow-red-600/50"
              >
                <Play className="w-5 h-5" />
                {progress && !completed ? 'Continue Watching' : 'Play'}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onFavoriteToggle?.(id)
                }}
                className="p-3.5 bg-gray-800/80 backdrop-blur-sm rounded-lg text-white hover:bg-gray-700 transition-all duration-200 hover:scale-105"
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
          <div className="absolute top-2 left-2 px-2 py-1 text-xs font-bold rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50">
            {ageRating}
          </div>
        )}

        {/* Exclusive badge */}
        {isExclusive && (
          <div className="absolute top-2 right-2 px-2 py-1 text-xs font-medium rounded-full bg-red-900/80 text-red-300 border border-red-500/30 flex items-center gap-1">
            <Star className="w-3 h-3 fill-current" />
            Exclusive
          </div>
        )}

        {/* Series badge */}
        {isSeries && seasonCount && (
          <div className="absolute bottom-2 left-2 px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50">
            {seasonCount} Season{seasonCount > 1 ? 's' : ''}
          </div>
        )}

        {/* Episode count for series */}
        {isSeries && episodeCount && !seasonCount && (
          <div className="absolute bottom-2 left-2 px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50">
            {episodeCount} Ep{episodeCount > 1 ? 's' : ''}
          </div>
        )}

        {/* Duration for movies */}
        {!isSeries && duration && (
          <div className="absolute bottom-2 left-2 px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDuration(duration)}
          </div>
        )}

        {/* Rating */}
        {averageRating && averageRating > 0 && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-yellow-400 border border-gray-700/50">
            <Star className="w-3 h-3 fill-current" />
            {averageRating.toFixed(1)}
          </div>
        )}
      </div>

      <div className="mt-3">
        <h3 className="font-medium text-white truncate group-hover:text-netflix-red transition-colors leading-tight">
          {title}
        </h3>
        <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
          {isSeries && seasonCount && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 bg-gray-800/50 rounded">
              <Tv className="w-3 h-3" />
              {seasonCount} Season{seasonCount > 1 ? 's' : ''}
            </span>
          )}
          {!isSeries && duration && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 bg-gray-800/50 rounded">
              <Clock className="w-3 h-3" />
              {formatDuration(duration)}
            </span>
          )}
          {averageRating && averageRating > 0 && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 bg-gray-800/50 rounded text-yellow-400">
              <Star className="w-3 h-3 fill-current" />
              {averageRating.toFixed(1)}
            </span>
          )}
        </div>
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
  backdropUrl?: string
  duration?: number
  progress: number
  completed?: boolean
  ageRating?: string
  type?: 'MOVIE' | 'SERIES'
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
  backdropUrl,
  duration,
  progress,
  completed,
  ageRating,
  type,
  episodeTitle,
  seasonNumber,
  episodeNumber,
  lastWatchedAt,
  onRemove,
  className,
}: ContinueWatchingCardProps) {
  const [hovered, setHovered] = React.useState(false)

  const isSeries = type === 'SERIES'
  const imageUrl = backdropUrl || bannerUrl || thumbnailUrl || '/placeholder-series.jpg'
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
      <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-800 shadow-lg shadow-black/20 transition-all duration-300 group-hover:shadow-xl group-hover:shadow-black/40">
        <Image
          src={imageUrl}
          alt={title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="200px"
          placeholder="blur"
          blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gray-600/50">
          <div
            className="h-full bg-netflix-red transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Hover actions */}
        {hovered && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent flex items-end p-3 pb-4">
            <div className="w-full flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  window.location.href = `/watch/${slug}`
                }}
                className="flex-1 py-2.5 bg-netflix-red text-white font-medium rounded-lg hover:bg-netflix-darkred transition-all duration-200 text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/30"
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
                  className="p-2.5 bg-gray-800/80 backdrop-blur-sm rounded-lg text-white hover:bg-gray-700 transition-all duration-200 hover:scale-105"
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
          <div className="absolute top-1 left-1 px-1.5 py-0.5 text-[10px] font-bold rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50">
            {ageRating}
          </div>
        )}

        {/* Series episode indicator */}
        {isSeries && seasonNumber && episodeNumber && (
          <div className="absolute top-1 right-1 px-1.5 py-0.5 text-[10px] font-medium rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50">
            S{seasonNumber}E{episodeNumber}
          </div>
        )}

        {/* Exclusive badge */}
        {isSeries && (
          <div className="absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] font-medium rounded bg-gray-800/80 backdrop-blur-sm text-gray-300 border border-gray-700/50 flex items-center gap-0.5">
            <Tv className="w-2.5 h-2.5" />
            Series
          </div>
        )}
      </div>

      <div className="mt-2 min-h-[48px]">
        <h3 className="font-medium text-white truncate group-hover:text-netflix-red transition-colors text-sm leading-tight">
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