'use client'

import * as React from 'react'
import Image from 'next/image'
import { cn, formatDuration, formatRelativeTime } from '@/lib/utils'
import { Play, Clock, Bookmark, BookmarkCheck, Star, Tv, Film, Check, X, ArrowRight } from 'lucide-react'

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
    tags?: string[]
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
  const [imageLoaded, setImageLoaded] = React.useState(false)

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
    category,
    releaseYear,
    tags,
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
      <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-800 shadow-lg shadow-black/20 transition-all duration-500 group-hover:shadow-[0_0_40px_-10px_rgba(229,9,20,0.3)] group-hover:shadow-xl">
        {/* Background image with blur placeholder */}
        <div className="absolute inset-0 z-0">
          <Image
            src={imageUrl}
            alt={title}
            fill
            className={cn(
              'object-cover transition-all duration-700 ease-out',
              'group-hover:scale-110',
              hovered ? 'scale-110' : 'scale-100',
              imageLoaded ? 'opacity-100' : 'opacity-0'
            )}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            priority={priority}
            placeholder="blur"
            blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            onLoad={() => setImageLoaded(true)}
          />

          {/* Layered gradients for depth */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/95 via-gray-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100" />
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(ellipse 80% 50% at 50% 100%, rgba(229,9,20,0.15) 0%, transparent 70%)',
            opacity: hovered ? 1 : 0
          }} className="transition-opacity duration-500" />
        </div>

        {/* Progress bar - animated */}
        {(progress || completed) && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-600/50 group-hover:bg-gray-600 transition-colors">
            <div
              className="h-full bg-netflix-red transition-all duration-500 ease-out origin-left"
              style={{
                width: completed ? '100%' : `${progressPercent}%`,
                transform: completed || progressPercent > 0 ? 'scaleX(1)' : 'scaleX(0)'
              }}
            />
          </div>
        )}

        {/* Hover overlay with rich actions */}
        {hovered && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent flex items-end p-4 pb-6 z-10 animate-fade-in">
            <div className="w-full space-y-3">
              {/* Primary action row */}
              <div className="flex items-center gap-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    window.location.href = `/watch/${slug}`
                  }}
                  className="flex-1 py-3.5 bg-netflix-red text-white font-semibold rounded-lg hover:bg-netflix-darkred transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 hover:shadow-red-600/50 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Play className="w-5 h-5" />
                  {progress && !completed ? 'Continue Watching' : 'Play'}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onFavoriteToggle?.(id)
                  }}
                  className="p-3.5 bg-gray-800/80 backdrop-blur-sm rounded-lg text-white hover:bg-gray-700 transition-all duration-200 hover:scale-105 active:scale-95 border border-gray-700/50"
                  aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                  {isFavorite ? (
                    <BookmarkCheck className="w-6 h-6 fill-white" />
                  ) : (
                    <Bookmark className="w-6 h-6" />
                  )}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    window.location.href = `/details/${slug}`
                  }}
                  className="p-3.5 bg-gray-800/80 backdrop-blur-sm rounded-lg text-white hover:bg-gray-700 transition-all duration-200 hover:scale-105 active:scale-95 border border-gray-700/50"
                  aria-label="More info"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
              </div>

              {/* Metadata row on hover */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-300 opacity-90">
                {ageRating && (
                  <span className="px-2 py-1 bg-gray-800/50 rounded border border-gray-700/50 flex items-center gap-1">
                    {ageRating}
                  </span>
                )}
                {releaseYear && (
                  <span className="px-2 py-1 bg-gray-800/50 rounded border border-gray-700/50">
                    {releaseYear}
                  </span>
                )}
                {isSeries && seasonCount && (
                  <span className="px-2 py-1 bg-gray-800/50 rounded border border-gray-700/50 flex items-center gap-1">
                    <Tv className="w-3 h-3" />
                    {seasonCount} Season{seasonCount > 1 ? 's' : ''}
                  </span>
                )}
                {!isSeries && duration && (
                  <span className="px-2 py-1 bg-gray-800/50 rounded border border-gray-700/50 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDuration(duration)}
                  </span>
                )}
                {averageRating && averageRating > 0 && (
                  <span className="px-2 py-1 bg-gray-800/50 rounded border border-gray-700/50 text-yellow-400 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" />
                    {averageRating.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Badges - always visible on the card */}
        <div className="absolute top-2 left-2 right-2 z-10 flex flex-wrap items-start justify-between gap-1 pointer-events-none">
          {/* Left badges */}
          <div className="flex flex-wrap items-center gap-1 pointer-events-auto">
            {ageRating && (
              <span className="px-2 py-1 text-xs font-bold rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50 shadow-sm">
                {ageRating}
              </span>
            )}
            {isExclusive && (
              <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-900/90 text-red-300 border border-red-500/40 flex items-center gap-1 shadow-sm shadow-red-900/20">
                <Star className="w-3 h-3 fill-current" />
                Exclusive
              </span>
            )}
            {averageRating && averageRating >= 9 && (
              <span className="px-2 py-1 text-xs font-bold rounded bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 flex items-center gap-1 shadow-sm shadow-yellow-500/10">
                <Star className="w-3 h-3 fill-current" />
                {averageRating.toFixed(1)}
              </span>
            )}
          </div>

          {/* Right badges */}
          <div className="flex flex-wrap items-center gap-1 pointer-events-auto justify-end">
            {isSeries && seasonCount && (
              <span className="px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50 shadow-sm">
                {seasonCount} S
              </span>
            )}
            {isSeries && episodeCount && !seasonCount && (
              <span className="px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50 shadow-sm">
                {episodeCount} Ep
              </span>
            )}
            {!isSeries && duration && (
              <span className="px-2 py-1 text-xs font-medium rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50 flex items-center gap-1 shadow-sm">
                <Clock className="w-3 h-3" />
                {formatDuration(duration)}
              </span>
            )}
          </div>
        </div>

        {/* Category tag at bottom left when not hovered */}
        {!hovered && category && (
          <div className="absolute bottom-3 left-3 z-10 px-2 py-1 text-xs font-medium rounded-full bg-gray-900/80 backdrop-blur-sm text-gray-300 border border-gray-700/50 transition-all duration-300 opacity-70 group-hover:opacity-100">
            {category.name}
          </div>
        )}
      </div>

      {/* Info section below card */}
      <div className="mt-3 animate-slide-up">
        <h3 className="font-medium text-white truncate group-hover:text-netflix-red transition-colors duration-300 leading-tight">
          {title}
        </h3>
        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-gray-400">
          {isSeries && seasonCount && (
            <span className="flex items-center gap-1 px-2 py-0.5 bg-gray-800/50 rounded-full border border-gray-700/50 transition-colors group-hover:border-gray-600">
              <Tv className="w-3 h-3" />
              {seasonCount} Season{seasonCount > 1 ? 's' : ''}
            </span>
          )}
          {!isSeries && duration && (
            <span className="flex items-center gap-1 px-2 py-0.5 bg-gray-800/50 rounded-full border border-gray-700/50 transition-colors group-hover:border-gray-600">
              <Clock className="w-3 h-3" />
              {formatDuration(duration)}
            </span>
          )}
          {averageRating && averageRating > 0 && (
            <span className="flex items-center gap-1 px-2 py-0.5 bg-gray-800/50 rounded-full border border-gray-700/50 text-yellow-400 transition-colors group-hover:border-yellow-500/50">
              <Star className="w-3 h-3 fill-current" />
              {averageRating.toFixed(1)}
            </span>
          )}
          {releaseYear && (
            <span className="px-2 py-0.5 bg-gray-800/50 rounded-full border border-gray-700/50 transition-colors group-hover:border-gray-600">
              {releaseYear}
            </span>
          )}
        </div>

        {/* Tags preview */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {tags.slice(0, 3).map((tag, i) => (
              <span key={i} className="text-[10px] text-gray-500 px-1.5 py-0.5 bg-gray-800/30 rounded transition-colors group-hover:text-gray-300 group-hover:bg-gray-800/50">
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="text-[10px] text-gray-500 px-1.5 py-0.5 bg-gray-800/30 rounded">
                +{tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Global styles for animations */}
      <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.4s ease-out forwards; }
        .delay-100 { animation-delay: 100ms; animation-fill-mode: both; }
      `}</style>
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
  const [imageLoaded, setImageLoaded] = React.useState(false)

  const isSeries = type === 'SERIES'
  const imageUrl = backdropUrl || bannerUrl || thumbnailUrl || '/placeholder-series.jpg'
  const progressPercent = duration ? (progress / duration) * 100 : 0
  const timeRemaining = duration ? Math.round(duration - progress) : 0

  return (
    <article
      className={cn(
        'relative cursor-pointer group w-48 sm:w-56 md:w-64 lg:w-72 xl:w-80 flex-shrink-0',
        className
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-800 shadow-lg shadow-black/20 transition-all duration-500 group-hover:shadow-[0_0_30px_-8px_rgba(229,9,20,0.3)] group-hover:shadow-xl">
        <div className="absolute inset-0 z-0">
          <Image
            src={imageUrl}
            alt={title}
            fill
            className={cn(
              'object-cover transition-transform duration-500 ease-out',
              'group-hover:scale-105',
              hovered ? 'scale-105' : 'scale-100',
              imageLoaded ? 'opacity-100' : 'opacity-0'
            )}
            sizes="200px"
            placeholder="blur"
            blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            onLoad={() => setImageLoaded(true)}
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Progress bar - always visible for continue watching */}
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gray-600/50 group-hover:bg-gray-600 transition-colors">
          <div
            className="h-full bg-netflix-red transition-all duration-500 ease-out origin-left"
            style={{
              width: `${progressPercent}%`,
              transform: progressPercent > 0 ? 'scaleX(1)' : 'scaleX(0)'
            }}
          />
        </div>

        {/* Progress percentage indicator */}
        <div className="absolute bottom-2 right-2 z-10 px-2 py-1 text-[10px] font-bold rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50 shadow-sm">
          {Math.round(progressPercent)}%
        </div>

        {/* Hover actions */}
        {hovered && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent flex items-end p-3 pb-4 z-10 animate-fade-in">
            <div className="w-full space-y-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    window.location.href = `/watch/${slug}`
                  }}
                  className="flex-1 py-2.5 bg-netflix-red text-white font-medium rounded-lg hover:bg-netflix-darkred transition-all duration-200 text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/30 hover:shadow-red-600/50 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Play className="w-4 h-4" />
                  {completed ? 'Watch Again' : 'Continue'}
                </button>
                {onRemove && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemove(id)
                    }}
                    className="p-2.5 bg-gray-800/80 backdrop-blur-sm rounded-lg text-white hover:bg-gray-700 hover:text-red-400 transition-all duration-200 hover:scale-105 active:scale-95 border border-gray-700/50"
                    aria-label="Remove from continue watching"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Episode info on hover */}
              {isSeries && episodeTitle && (
                <div className="text-xs text-gray-300 px-1">
                  <span className="text-netflix-red font-medium">S{seasonNumber}E{episodeNumber}</span> • {episodeTitle}
                </div>
              )}

              {/* Time remaining */}
              {!isSeries && duration && !completed && (
                <div className="text-xs text-gray-300 px-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {timeRemaining} min remaining
                </div>
              )}
            </div>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-1 left-1 right-1 z-10 flex flex-wrap items-start justify-between gap-1 pointer-events-none">
          <div className="flex flex-wrap items-center gap-1 pointer-events-auto">
            {ageRating && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50 shadow-sm">
                {ageRating}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1 pointer-events-auto justify-end">
            {isSeries && seasonNumber && episodeNumber && (
              <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-black/80 backdrop-blur-sm text-white border border-gray-700/50 shadow-sm">
                S{seasonNumber}E{episodeNumber}
              </span>
            )}
          </div>
        </div>

        {/* Bottom info overlay - shows episode title for series */}
        {!hovered && isSeries && episodeTitle && (
          <div className="absolute bottom-2 left-2 right-2 z-10 px-2 py-1.5 text-xs text-gray-300 bg-black/70 backdrop-blur-sm rounded border border-gray-700/50 truncate transition-opacity duration-300 opacity-80 group-hover:opacity-100">
            S{seasonNumber}E{episodeNumber} · {episodeTitle}
          </div>
        )}
      </div>

      <div className="mt-2 min-h-[48px] animate-slide-up">
        <h3 className="font-medium text-white truncate group-hover:text-netflix-red transition-colors duration-300 text-sm leading-tight">
          {title}
        </h3>
        {episodeTitle && (
          <p className="text-xs text-gray-400 truncate mt-0.5 font-medium">{episodeTitle}</p>
        )}
        <p className="text-[10px] text-gray-500 mt-1">{formatRelativeTime(lastWatchedAt)}</p>
        {!isSeries && duration && !completed && timeRemaining > 0 && (
          <p className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            {timeRemaining} min left
          </p>
        )}
      </div>

      <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.25s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.35s ease-out forwards; }
      `}</style>
    </article>
  )
}