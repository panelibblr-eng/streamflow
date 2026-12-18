'use client'

import { useEffect, useState, useCallback, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, Filter, X, Grid, List, Menu, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { VideoCard } from '@/components/ui/video-card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuCheckboxItem } from '@/components/ui/dropdown'
import { Video, Category } from '@/types/video'

const categories = [
  { id: 'all', name: 'All', slug: 'all' },
  { id: 'action', name: 'Action', slug: 'action' },
  { id: 'comedy', name: 'Comedy', slug: 'comedy' },
  { id: 'drama', name: 'Drama', slug: 'drama' },
  { id: 'horror', name: 'Horror', slug: 'horror' },
  { id: 'sci-fi', name: 'Sci-Fi', slug: 'sci-fi' },
  { id: 'thriller', name: 'Thriller', slug: 'thriller' },
  { id: 'documentary', name: 'Documentary', slug: 'documentary' },
  { id: 'animation', name: 'Animation', slug: 'animation' },
  { id: 'romance', name: 'Romance', slug: 'romance' },
  { id: 'crime', name: 'Crime', slug: 'crime' },
  { id: 'fantasy', name: 'Fantasy', slug: 'fantasy' },
]

const sortOptions = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'trending', label: 'Trending' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'title', label: 'A-Z' },
]

const typeOptions = [
  { value: 'all', label: 'All Types' },
  { value: 'MOVIE', label: 'Movies' },
  { value: 'SERIES', label: 'Series' },
]

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">Loading...</div>}>
      <BrowsePageContent />
    </Suspense>
  )
}

function BrowsePageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [videos, setVideos] = useState<Video[]>([])
  const [allCategories, setAllCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const selectedCategories = searchParams.getAll('category') || []
  const selectedType = searchParams.get('type') || 'all'
  const sortBy = searchParams.get('sort') || 'popular'
  const searchQuery = searchParams.get('q') || ''
  const exclusive = searchParams.get('exclusive') === 'true'
  const trending = searchParams.get('trending') === 'true'

  const buildQueryString = useCallback((params: Record<string, string | string[] | undefined>) => {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) return
      if (Array.isArray(value)) {
        value.forEach(v => searchParams.append(key, v))
      } else {
        searchParams.set(key, value)
      }
    })
    return searchParams.toString()
  }, [])

  const fetchVideos = useCallback(async (pageNum: number = 1, append: boolean = false) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', pageNum.toString())
      params.set('limit', '24')

      selectedCategories.forEach(c => params.append('category', c))
      if (selectedType !== 'all') params.set('type', selectedType)
      if (sortBy !== 'popular') params.set('sort', sortBy)
      if (searchQuery) params.set('q', searchQuery)
      if (exclusive) params.set('exclusive', 'true')
      if (trending) params.set('trending', 'true')

      const response = await fetch(`/api/videos?${params.toString()}`)
      const data = await response.json()

      if (append) {
        setVideos(prev => [...prev, ...data.videos])
      } else {
        setVideos(data.videos)
      }
      setTotalCount(data.totalCount)
      setHasMore(data.hasMore)
    } catch (error) {
      console.error('Failed to fetch videos:', error)
    } finally {
      setLoading(false)
    }
  }, [selectedCategories, selectedType, sortBy, searchQuery, exclusive, trending])

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch('/api/categories')
      const data = await response.json()
      setAllCategories(data.categories)
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }, [])

  useEffect(() => {
    fetchVideos(1, false)
    fetchCategories()
    setPage(1)
  }, [selectedCategories, selectedType, sortBy, searchQuery, exclusive, trending, fetchVideos, fetchCategories])

  useEffect(() => {
    if (hasMore && !loading) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            setPage(prev => prev + 1)
          }
        },
        { threshold: 0.1 }
      )
      const sentinel = document.getElementById('load-more-sentinel')
      if (sentinel) observer.observe(sentinel)
      return () => observer.disconnect()
    }
  }, [hasMore, loading, page])

  useEffect(() => {
    if (page > 1) {
      fetchVideos(page, true)
    }
  }, [page, fetchVideos])

  const handleCategoryToggle = (categorySlug: string) => {
    const newCategories = selectedCategories.includes(categorySlug)
      ? selectedCategories.filter(c => c !== categorySlug)
      : [...selectedCategories, categorySlug]

    const params = new URLSearchParams(searchParams.toString())
    params.delete('category')
    newCategories.forEach(c => params.append('category', c))
    params.delete('page')
    router.push(`/browse?${params.toString()}`)
  }

  const handleTypeChange = (type: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (type === 'all') params.delete('type')
    else params.set('type', type)
    params.delete('page')
    router.push(`/browse?${params.toString()}`)
  }

  const handleSortChange = (sort: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (sort === 'popular') params.delete('sort')
    else params.set('sort', sort)
    params.delete('page')
    router.push(`/browse?${params.toString()}`)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget as HTMLFormElement)
    const query = formData.get('q') as string
    const params = new URLSearchParams(searchParams.toString())
    if (query) params.set('q', query)
    else params.delete('q')
    params.delete('page')
    router.push(`/browse?${params.toString()}`)
  }

  const clearFilters = () => {
    const params = new URLSearchParams()
    if (searchQuery) params.set('q', searchQuery)
    router.push(`/browse?${params.toString()}`)
  }

  const hasActiveFilters = selectedCategories.length > 0 || selectedType !== 'all' || exclusive || trending

  return (
    <div className="min-h-screen bg-gray-950">
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <form onSubmit={handleSearch} className="relative flex-1 max-w-xl">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <Input
                name="q"
                type="search"
                placeholder="Search movies, series..."
                defaultValue={searchQuery}
                className="pl-10 pr-10 bg-gray-800 border-gray-700 placeholder-gray-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString())
                    params.delete('q')
                    params.delete('page')
                    router.push(`/browse?${params.toString()}`)
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </form>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                onClick={() => setViewMode('grid')}
                className="hidden sm:flex"
                aria-label="Grid view"
              >
                <Grid className="w-5 h-5" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                onClick={() => setViewMode('list')}
                className="hidden sm:flex"
                aria-label="List view"
              >
                <List className="w-5 h-5" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Filter className="w-4 h-4" />
                    <span className="hidden sm:inline">Filters</span>
                    {hasActiveFilters && (
                      <span className="w-2 h-2 bg-red-500 rounded-full" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64 bg-gray-900 border-gray-700" side="bottom" align="end">
                  <DropdownMenuLabel className="text-white">Filter by</DropdownMenuLabel>

                  <div className="px-2 py-1">
                    <label className="text-sm font-medium text-gray-300 block mb-2">Type</label>
                    {typeOptions.map((option) => (
                      <DropdownMenuCheckboxItem
                        key={option.value}
                        checked={selectedType === option.value}
                        onCheckedChange={() => handleTypeChange(option.value)}
                        className="flex items-center gap-2 px-2 py-1.5 text-sm text-gray-300 hover:text-white"
                      >
                        {option.label}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </div>

                  <DropdownMenuSeparator className="border-gray-700" />

                  <div className="px-2 py-1">
                    <label className="text-sm font-medium text-gray-300 block mb-2">Categories</label>
                    {categories.filter(c => c.id !== 'all').map((category) => (
                      <DropdownMenuCheckboxItem
                        key={category.id}
                        checked={selectedCategories.includes(category.slug)}
                        onCheckedChange={() => handleCategoryToggle(category.slug)}
                        className="flex items-center gap-2 px-2 py-1.5 text-sm text-gray-300 hover:text-white"
                      >
                        {category.name}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </div>

                  <DropdownMenuSeparator className="border-gray-700" />

                  <DropdownMenuCheckboxItem
                    checked={exclusive}
                    onCheckedChange={(checked) => {
                      const params = new URLSearchParams(searchParams.toString())
                      if (checked) params.set('exclusive', 'true')
                      else params.delete('exclusive')
                      params.delete('page')
                      router.push(`/browse?${params.toString()}`)
                    }}
                    className="flex items-center gap-2 px-2 py-1.5 text-sm text-gray-300 hover:text-white"
                  >
                    <span className="flex items-center gap-1">
                      <span className="w-4 h-4 rounded bg-gradient-to-br from-red-600 to-red-800" />
                      StreamFlow Originals
                    </span>
                  </DropdownMenuCheckboxItem>

                  <DropdownMenuCheckboxItem
                    checked={trending}
                    onCheckedChange={(checked) => {
                      const params = new URLSearchParams(searchParams.toString())
                      if (checked) params.set('trending', 'true')
                      else params.delete('trending')
                      params.delete('page')
                      router.push(`/browse?${params.toString()}`)
                    }}
                    className="flex items-center gap-2 px-2 py-1.5 text-sm text-gray-300 hover:text-white"
                  >
                    <span className="flex items-center gap-1">
                      <TrendingUp className="w-4 h-4" />
                      Trending Now
                    </span>
                  </DropdownMenuCheckboxItem>

                  {hasActiveFilters && (
                    <>
                      <DropdownMenuSeparator className="border-gray-700" />
                      <DropdownMenuItem
                        onClick={clearFilters}
                        className="text-red-400 hover:text-red-300"
                      >
                        Clear all filters
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2 hidden sm:flex">
                    <Menu className="w-4 h-4" />
                    Sort: {sortOptions.find(s => s.value === sortBy)?.label}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 bg-gray-900 border-gray-700" side="bottom" align="end">
                  <DropdownMenuLabel className="text-white">Sort by</DropdownMenuLabel>
                  {sortOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => handleSortChange(option.value)}
                      className={selectedType === option.value ? 'text-red-400' : 'text-gray-300 hover:text-white'}
                    >
                      {option.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Browse</h1>
            <p className="text-gray-400 mt-1">
              {totalCount} {totalCount === 1 ? 'title' : 'titles'} found
              {searchQuery && <span className="text-red-400 ml-2">for &quot;{searchQuery}&quot;</span>}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:hidden">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
            >
              <Grid className="w-5 h-5" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              onClick={() => setViewMode('list')}
              aria-label="List view"
            >
              <List className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {loading && videos.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] bg-gray-900 rounded-lg" />
                <div className="mt-2 h-4 bg-gray-900 rounded w-3/4" />
                <div className="mt-1 h-3 bg-gray-900 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : videos.length === 0 ? (
          <Card className="bg-gray-900/50 border-gray-800">
            <CardContent className="py-16 text-center">
              <svg className="mx-auto w-16 h-16 text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="text-xl font-semibold text-white mb-2">No results found</h2>
              <p className="text-gray-400 mb-6">
                {hasActiveFilters
                  ? 'Try adjusting your filters or search terms'
                  : 'No content available at the moment'}
              </p>
              {hasActiveFilters && (
                <Button variant="outline" onClick={clearFilters}>
                  <X className="mr-2 w-4 h-4" />
                  Clear filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {videos.map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    size="medium"
                    onPlay={() => window.location.href = `/watch/${video.slug}`}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {videos.map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    variant="continue-watching"
                    size="large"
                    onPlay={() => window.location.href = `/watch/${video.slug}`}
                  />
                ))}
              </div>
            )}

            <div id="load-more-sentinel" className="py-8 text-center">
              {hasMore && (
                <div className="flex items-center justify-center gap-2 text-gray-400">
                  <svg className="animate-spin h-5 w-5 text-red-500" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Loading more...
                </div>
              )}
              {!hasMore && videos.length > 0 && (
                <p className="text-gray-500">End of results</p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
