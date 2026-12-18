export interface Video {
  id: string
  title: string
  slug: string
  type: string
  description?: string
  shortDescription?: string
  thumbnailUrl?: string
  bannerUrl?: string
  backdropUrl?: string
  trailerUrl?: string
  muxAssetId?: string
  muxPlaybackId?: string
  duration?: number
  status: string
  quality: string[]
  releaseYear?: number
  releaseDate?: Date
  ageRating?: string
  tags: string[]
  cast?: string
  crew?: string
  director?: string
  viewCount: number
  averageRating: number
  ratingCount: number
  rating?: number
  isFeatured: boolean
  isTrending: boolean
  isExclusive?: boolean
  allowDownload: boolean
  createdAt: Date
  updatedAt: Date
  publishedAt?: Date
  categoryId: string
  category: Category
  episodes?: Episode[]
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  imageUrl?: string
  displayOrder: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Episode {
  id: string
  title: string
  description?: string
  episodeNumber: number
  seasonNumber: number
  thumbnailUrl?: string
  muxAssetId?: string
  muxPlaybackId?: string
  hlsUrl?: string
  duration?: number
  status: string
  releaseDate?: Date
  createdAt: Date
  updatedAt: Date
  videoId: string
}

export interface WatchHistory {
  id: string
  userId: string
  videoId: string
  episodeId?: string
  progress: number
  completed: boolean
  completedAt?: Date
  lastWatchedAt: Date
  deviceId?: string
  ipAddress?: string
}

export interface Favorite {
  id: string
  userId: string
  videoId: string
  createdAt: Date
}

export interface Rating {
  id: string
  userId: string
  videoId: string
  score: number
  review?: string
  createdAt: Date
  updatedAt: Date
}