'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, SkipBack, SkipForward, Settings, Loader2 } from 'lucide-react'

interface VideoPlayerProps {
  src: string
  poster?: string
  title?: string
  autoPlay?: boolean
  onTimeUpdate?: (currentTime: number, duration: number) => void
  onEnded?: () => void
  onError?: (error: Error) => void
  defaultVolume?: number
  playbackId?: string
  isSeries?: boolean
  episodeTitle?: string
  nextEpisode?: { title: string; href: string } | null
  onNextEpisode?: () => void
  onPreviousEpisode?: () => void
  videoId?: string
  episodeId?: string
  showNextEpisode?: boolean
}

export function VideoPlayer({
  src,
  poster,
  title,
  autoPlay = false,
  onTimeUpdate,
  onEnded,
  onError,
  defaultVolume = 0.8,
  playbackId,
  isSeries = false,
  episodeTitle,
  nextEpisode,
}: VideoPlayerProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = React.useState(false)
  const [showControls, setShowControls] = React.useState(true)
  const [volume, setVolume] = React.useState(defaultVolume)
  const [isMuted, setIsMuted] = React.useState(false)
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  const [currentTime, setCurrentTime] = React.useState(0)
  const [duration, setDuration] = React.useState(0)
  const [buffered, setBuffered] = React.useState(0)
  const [quality, setQuality] = React.useState<'auto' | '480p' | '720p' | '1080p' | '4k'>('auto')
  const [speed, setSpeed] = React.useState(1)
  const [showQualityMenu, setShowQualityMenu] = React.useState(false)
  const [showSpeedMenu, setShowSpeedMenu] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const controlsTimeoutRef = React.useRef<NodeJS.Timeout>()

  React.useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.volume = isMuted ? 0 : volume
    video.playbackRate = speed

    if (autoPlay) {
      video.play().catch(() => {
        setIsPlaying(false)
      })
    }

    const handleLoadStart = () => setIsLoading(true)
    const handleLoadedData = () => setIsLoading(false)
    const handleCanPlay = () => setIsLoading(false)
    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime)
      onTimeUpdate?.(video.currentTime, video.duration)
    }
    const handleDurationChange = () => setDuration(video.duration)
    const handleProgress = () => {
      if (video.buffered.length > 0) {
        setBuffered(video.buffered.end(video.buffered.length - 1))
      }
    }
    const handlePlay = () => setIsPlaying(true)
    const handlePause = () => setIsPlaying(false)
    const handleEnded = () => {
      setIsPlaying(false)
      onEnded?.()
      if (nextEpisode) {
        setTimeout(() => {
          window.location.href = nextEpisode.href
        }, 10000)
      }
    }
    const handleError = () => {
      setIsLoading(false)
      const err = video.error?.message || 'Video playback error'
      setError(err)
      onError?.(new Error(err))
    }
    const handleVolumeChange = () => {
      setVolume(video.volume)
      setIsMuted(video.muted)
    }
    const handleRateChange = () => setSpeed(video.playbackRate)
    const handleWaiting = () => setIsLoading(true)
    const handlePlaying = () => setIsLoading(false)

    video.addEventListener('loadstart', handleLoadStart)
    video.addEventListener('loadeddata', handleLoadedData)
    video.addEventListener('canplay', handleCanPlay)
    video.addEventListener('timeupdate', handleTimeUpdate)
    video.addEventListener('durationchange', handleDurationChange)
    video.addEventListener('progress', handleProgress)
    video.addEventListener('play', handlePlay)
    video.addEventListener('pause', handlePause)
    video.addEventListener('ended', handleEnded)
    video.addEventListener('error', handleError)
    video.addEventListener('volumechange', handleVolumeChange)
    video.addEventListener('ratechange', handleRateChange)
    video.addEventListener('waiting', handleWaiting)
    video.addEventListener('playing', handlePlaying)

    return () => {
      video.removeEventListener('loadstart', handleLoadStart)
      video.removeEventListener('loadeddata', handleLoadedData)
      video.removeEventListener('canplay', handleCanPlay)
      video.removeEventListener('timeupdate', handleTimeUpdate)
      video.removeEventListener('durationchange', handleDurationChange)
      video.removeEventListener('progress', handleProgress)
      video.removeEventListener('play', handlePlay)
      video.removeEventListener('pause', handlePause)
      video.removeEventListener('ended', handleEnded)
      video.removeEventListener('error', handleError)
      video.removeEventListener('volumechange', handleVolumeChange)
      video.removeEventListener('ratechange', handleRateChange)
      video.removeEventListener('waiting', handleWaiting)
      video.removeEventListener('playing', handlePlaying)
    }
  }, [autoPlay, isMuted, volume, speed, onTimeUpdate, onEnded, onError, nextEpisode])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (isPlaying) video.pause()
    else video.play()
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (!video) return
    video.muted = !isMuted
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video) return
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    video.volume = newVolume
    video.muted = newVolume === 0
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video) return
    const newTime = parseFloat(e.target.value)
    video.currentTime = newTime
    setCurrentTime(newTime)
  }

  const toggleFullscreen = async () => {
    const container = videoRef.current?.parentElement
    if (!container) return

    if (!isFullscreen) {
      try {
        await container.requestFullscreen()
        setIsFullscreen(true)
      } catch (err) {
        console.error('Fullscreen error:', err)
      }
    } else {
      try {
        await document.exitFullscreen()
        setIsFullscreen(false)
      } catch (err) {
        console.error('Exit fullscreen error:', err)
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const video = videoRef.current
    if (!video) return

    switch (e.key) {
      case ' ':
      case 'k':
        e.preventDefault()
        togglePlay()
        break
      case 'ArrowLeft':
        e.preventDefault()
        video.currentTime = Math.max(0, video.currentTime - 10)
        break
      case 'ArrowRight':
        e.preventDefault()
        video.currentTime = Math.min(video.duration, video.currentTime + 10)
        break
      case 'ArrowUp':
        e.preventDefault()
        video.volume = Math.min(1, video.volume + 0.1)
        break
      case 'ArrowDown':
        e.preventDefault()
        video.volume = Math.max(0, video.volume - 0.1)
        break
      case 'm':
        e.preventDefault()
        toggleMute()
        break
      case 'f':
        e.preventDefault()
        toggleFullscreen()
        break
      case '0':
        e.preventDefault()
        video.currentTime = 0
        break
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
      case '6':
      case '7':
      case '8':
      case '9':
        e.preventDefault()
        video.currentTime = video.duration * (parseInt(e.key) / 10)
        break
    }
  }

  const handleMouseMove = () => {
    setShowControls(true)
    clearTimeout(controlsTimeoutRef.current)
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false)
    }, 3000)
  }

  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600)
    const minutes = Math.floor((time % 3600) / 60)
    const seconds = Math.floor(time % 60)
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const handleQualityChange = (newQuality: typeof quality) => {
    setQuality(newQuality)
    setShowQualityMenu(false)
    // In a real implementation, this would switch HLS quality
    // For Mux, quality selection is automatic based on bandwidth
  }

  const handleSpeedChange = (newSpeed: number) => {
    const video = videoRef.current
    if (!video) return
    video.playbackRate = newSpeed
    setSpeed(newSpeed)
    setShowSpeedMenu(false)
  }

  if (error) {
    return (
      <div className="relative w-full aspect-video bg-gray-900 rounded-xl flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-red-400 mb-4 text-6xl">⚠️</div>
          <h3 className="text-xl font-semibold text-white mb-2">Playback Error</h3>
          <p className="text-gray-400 max-w-md mx-auto">{error}</p>
          <button
            onClick={() => videoRef.current?.load()}
            className="mt-4 px-6 py-2 bg-netflix-red text-white rounded hover:bg-netflix-darkred transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="relative w-full aspect-video bg-black rounded-xl overflow-hidden"
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      onMouseMove={handleMouseMove}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="w-full h-full object-contain"
        playsInline
        disablePictureInPicture={false}
        controls={false}
      />

      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
          <Loader2 className="h-12 w-12 text-white animate-spin" />
        </div>
      )}

      {showControls && (
        <>
          {/* Top gradient */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/80 to-transparent z-10 pointer-events-none" />

          {/* Title bar */}
          <div className="absolute top-0 left-0 right-0 p-4 z-20 flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.history.back()}
                className="p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors text-white"
                aria-label="Back"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h3 className="text-white font-semibold truncate max-w-xs">
                  {episodeTitle || title}
                </h3>
                {isSeries && episodeTitle && (
                  <p className="text-xs text-gray-400 truncate max-w-xs">{title}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {nextEpisode && (
                <div className="bg-netflix-red px-3 py-1 rounded text-sm font-medium text-white">
                  Next: {nextEpisode.title}
                </div>
              )}
            </div>
          </div>

          {/* Bottom controls */}
          <div className="absolute bottom-0 left-0 right-0 p-4 z-20 bg-gradient-to-t from-black/95 via-black/80 to-transparent pointer-events-auto">
            {/* Progress bar */}
            <div className="mb-4">
              <div
                className="relative h-1.5 bg-gray-700 rounded-full cursor-pointer hover:h-3 transition-height duration-150"
                onClick={(e) => {
                  const video = videoRef.current
                  if (!video) return
                  const rect = e.currentTarget.getBoundingClientRect()
                  const percent = (e.clientX - rect.left) / rect.width
                  video.currentTime = video.duration * percent
                }}
              >
                <div
                  className="absolute top-0 left-0 h-full bg-gray-500 rounded-full"
                  style={{ width: `${(buffered / duration) * 100}%` }}
                />
                <div
                  className="absolute top-0 left-0 h-full bg-netflix-red rounded-full"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
                <div
                  className="absolute top-1/2 left-0 w-3 h-3 -translate-y-1/2 -translate-x-1/2 bg-white rounded-full opacity-0 hover:opacity-100 transition-opacity pointer-events-none"
                  style={{ left: `${(currentTime / duration) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-1 px-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Control buttons */}
            <div className="flex items-center justify-between gap-4">
              {/* Left controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={togglePlay}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-1" />
                  )}
                </button>
                <button
                  onClick={() => {
                    const video = videoRef.current
                    if (video) video.currentTime = Math.max(0, video.currentTime - 10)
                  }}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
                  aria-label="Rewind 10s"
                >
                  <SkipBack className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    const video = videoRef.current
                    if (video) video.currentTime = Math.min(video.duration, video.currentTime + 10)
                  }}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
                  aria-label="Forward 10s"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              {/* Center - time */}
              <div className="flex-1 flex justify-center">
                <span className="text-sm font-mono text-white px-3 py-1 bg-black/50 rounded">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              {/* Right controls */}
              <div className="flex items-center gap-2">
                {/* Volume */}
                <div className="relative">
                  <button
                    onClick={toggleMute}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-5 h-5" />
                    ) : (
                      <Volume2 className="w-5 h-5" />
                    )}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-24 h-2 appearance-none bg-gray-700 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{
                      background: `linear-gradient(to right, white ${volume * 100}%, gray ${volume * 100}%)`
                    }}
                  />
                </div>

                {/* Playback speed */}
                <div className="relative group">
                  <button
                    onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                    className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 transition-colors text-sm font-medium text-white"
                  >
                    {speed}x
                  </button>
                  {showSpeedMenu && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-gray-900 rounded-lg border border-gray-700 p-2 shadow-xl z-50">
                      {[0.5, 0.75, 1, 1.25, 1.5, 2].map(s => (
                        <button
                          key={s}
                          onClick={() => handleSpeedChange(s)}
                          className={cn(
                            'w-full px-3 py-1.5 rounded text-sm transition-colors',
                            speed === s
                              ? 'bg-netflix-red text-white'
                              : 'text-gray-300 hover:bg-gray-800'
                          )}
                        >
                          {s}x
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quality */}
                <div className="relative group">
                  <button
                    onClick={() => setShowQualityMenu(!showQualityMenu)}
                    className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 transition-colors text-sm font-medium text-white"
                  >
                    {quality === 'auto' ? 'Auto' : quality}
                  </button>
                  {showQualityMenu && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-gray-900 rounded-lg border border-gray-700 p-2 shadow-xl z-50">
                      {['auto', '480p', '720p', '1080p', '4k'].map(q => (
                        <button
                          key={q}
                          onClick={() => handleQualityChange(q as typeof quality)}
                          className={cn(
                            'w-full px-3 py-1.5 rounded text-sm transition-colors',
                            quality === q
                              ? 'bg-netflix-red text-white'
                              : 'text-gray-300 hover:bg-gray-800'
                          )}
                        >
                          {q === 'auto' ? 'Auto' : q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Fullscreen */}
                <button
                  onClick={toggleFullscreen}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                >
                  {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Next episode overlay */}
          {nextEpisode && !isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-30">
              <div className="bg-gray-900 rounded-xl p-8 max-w-md mx-4 text-center border border-gray-700">
                <h3 className="text-xl font-semibold text-white mb-2">Up Next</h3>
                <p className="text-gray-400 mb-4">{nextEpisode.title}</p>
                <div className="flex gap-4 justify-center">
                  <button
                    onClick={() => window.location.href = nextEpisode.href}
                    className="px-6 py-2 bg-netflix-red text-white rounded hover:bg-netflix-darkred transition-colors"
                  >
                    Play Now
                  </button>
                  <button
                    onClick={() => setShowControls(true)}
                    className="px-6 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-4">Auto-playing in 10 seconds...</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}