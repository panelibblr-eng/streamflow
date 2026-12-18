'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Save, Loader2, ArrowLeft, Trash2, Eye, Film, Tv, Play, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

interface Category {
  id: string
  name: string
  slug: string
}

interface Episode {
  id: string
  title: string
  episodeNumber: number
  seasonNumber: number
  duration: number | null
  description: string | null
  thumbnailUrl: string | null
  videoUrl: string | null
  status: string
  isFree: boolean
}

interface Video {
  id: string
  title: string
  slug: string
  description: string | null
  type: string
  status: string
  thumbnailUrl: string | null
  bannerUrl: string | null
  trailerUrl: string | null
  releaseYear: number | null
  duration: number | null
  ageRating: string
  tags: string[]
  isFeatured: boolean
  isExclusive: boolean
  seasonNumber: number | null
  viewCount: number
  categories: { category: Category }[]
  episodes: Episode[]
  createdAt: string
  updatedAt: string
}

export default function EditContent() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [categories, setCategories] = useState<Category[]>([])
  const [video, setVideo] = useState<Video | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'MOVIE',
    status: 'DRAFT',
    categoryIds: [] as string[],
    thumbnailUrl: '',
    bannerUrl: '',
    trailerUrl: '',
    releaseYear: '',
    duration: '',
    ageRating: 'TV-MA',
    tags: '',
    isFeatured: false,
    isExclusive: false,
    seasonNumber: '',
  })

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/categories').then(res => res.json()),
      fetch(`/api/admin/content/${id}`).then(res => res.json()),
    ]).then(([cats, vid]) => {
      setCategories(cats)
      if (vid) {
        setVideo(vid)
        setFormData({
          title: vid.title,
          description: vid.description || '',
          type: vid.type,
          status: vid.status,
          categoryIds: vid.categories.map((c: any) => c.category.id),
          thumbnailUrl: vid.thumbnailUrl || '',
          bannerUrl: vid.bannerUrl || '',
          trailerUrl: vid.trailerUrl || '',
          releaseYear: vid.releaseYear?.toString() || '',
          duration: vid.duration?.toString() || '',
          ageRating: vid.ageRating,
          tags: vid.tags.join(', '),
          isFeatured: vid.isFeatured,
          isExclusive: vid.isExclusive,
          seasonNumber: vid.seasonNumber?.toString() || '',
        })
      }
      setLoading(false)
    }).catch(() => {
      toast.error('Failed to load content')
      setLoading(false)
    })
  }, [id])

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const res = await fetch(`/api/admin/content/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          releaseYear: formData.releaseYear ? parseInt(formData.releaseYear) : null,
          duration: formData.duration ? parseInt(formData.duration) : null,
          seasonNumber: formData.seasonNumber ? parseInt(formData.seasonNumber) : null,
          tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to update content')
      }

      toast.success('Content updated successfully')
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this content? This action cannot be undone.')) return

    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/content/${id}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Failed to delete content')

      toast.success('Content deleted successfully')
      router.push('/admin/content')
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    )
  }

  if (!video) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl text-white">Content not found</h2>
        <Button variant="outline" onClick={() => router.push('/admin/content')} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Content
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-white">Edit Content</h1>
            <p className="text-gray-400">{video.title} • {video.type}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={video.status === 'PUBLISHED' ? 'success' : video.status === 'DRAFT' ? 'secondary' : 'outline'}>
            {video.status}
          </Badge>
          <Badge variant="outline">{video.type}</Badge>
          <span className="text-gray-500 text-sm">{video.viewCount.toLocaleString()} views</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid grid-cols-4 gap-1 bg-gray-900 p-1 rounded-lg">
            <TabsTrigger value="basic" className="px-3 py-2 text-sm">Basic Info</TabsTrigger>
            <TabsTrigger value="media" className="px-3 py-2 text-sm">Media</TabsTrigger>
            <TabsTrigger value="categories" className="px-3 py-2 text-sm">Categories</TabsTrigger>
            <TabsTrigger value="episodes" className="px-3 py-2 text-sm" disabled={video.type !== 'SERIES'}>
              Episodes
            </TabsTrigger>
          </TabsList>

          {/* Basic Info */}
          <TabsContent value="basic" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="flex items-center gap-1">
                    Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="type" className="flex items-center gap-1">
                      Type <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.type} onValueChange={(v) => handleChange('type', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MOVIE"><Film className="w-4 h-4 mr-2" /> Movie</SelectItem>
                        <SelectItem value="SERIES"><Tv className="w-4 h-4 mr-2" /> Series</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={formData.status} onValueChange={(v) => handleChange('status', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DRAFT">Draft</SelectItem>
                        <SelectItem value="PUBLISHED">Published</SelectItem>
                        <SelectItem value="ARCHIVED">Archived</SelectItem>
                        <SelectItem value="PROCESSING">Processing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ageRating">Age Rating</Label>
                    <Select value={formData.ageRating} onValueChange={(v) => handleChange('ageRating', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select rating" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="G">G</SelectItem>
                        <SelectItem value="PG">PG</SelectItem>
                        <SelectItem value="PG-13">PG-13</SelectItem>
                        <SelectItem value="R">R</SelectItem>
                        <SelectItem value="NC-17">NC-17</SelectItem>
                        <SelectItem value="TV-Y">TV-Y</SelectItem>
                        <SelectItem value="TV-Y7">TV-Y7</SelectItem>
                        <SelectItem value="TV-G">TV-G</SelectItem>
                        <SelectItem value="TV-PG">TV-PG</SelectItem>
                        <SelectItem value="TV-14">TV-14</SelectItem>
                        <SelectItem value="TV-MA">TV-MA</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    placeholder="Enter a detailed description..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="releaseYear">Release Year</Label>
                    <Input
                      id="releaseYear"
                      type="number"
                      min="1900"
                      max={new Date().getFullYear() + 5}
                      value={formData.releaseYear}
                      onChange={(e) => handleChange('releaseYear', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <Input
                      id="duration"
                      type="number"
                      min="1"
                      value={formData.duration}
                      onChange={(e) => handleChange('duration', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="seasonNumber">Season Number</Label>
                    <Input
                      id="seasonNumber"
                      type="number"
                      min="1"
                      value={formData.seasonNumber}
                      onChange={(e) => handleChange('seasonNumber', e.target.value)}
                      disabled={formData.type !== 'SERIES'}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tags & Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="tags">Tags (comma-separated)</Label>
                  <Input
                    id="tags"
                    value={formData.tags}
                    onChange={(e) => handleChange('tags', e.target.value)}
                    placeholder="action, thriller, netflix-original"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 border-t border-gray-800 pt-4">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={formData.isFeatured}
                      onCheckedChange={(checked) => handleChange('isFeatured', checked)}
                    />
                    <Label htmlFor="isFeatured" className="text-white">Featured</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={formData.isExclusive}
                      onCheckedChange={(checked) => handleChange('isExclusive', checked)}
                    />
                    <Label htmlFor="isExclusive" className="text-white">Exclusive</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Media */}
          <TabsContent value="media" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Media URLs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
                  <Input
                    id="thumbnailUrl"
                    type="url"
                    value={formData.thumbnailUrl}
                    onChange={(e) => handleChange('thumbnailUrl', e.target.value)}
                  />
                  {formData.thumbnailUrl && (
                    <img src={formData.thumbnailUrl} alt="Preview" className="max-w-xs rounded-lg border border-gray-700" />
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bannerUrl">Banner URL</Label>
                  <Input
                    id="bannerUrl"
                    type="url"
                    value={formData.bannerUrl}
                    onChange={(e) => handleChange('bannerUrl', e.target.value)}
                  />
                  {formData.bannerUrl && (
                    <img src={formData.bannerUrl} alt="Preview" className="max-w-md rounded-lg border border-gray-700" />
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="trailerUrl">Trailer URL</Label>
                  <Input
                    id="trailerUrl"
                    type="url"
                    value={formData.trailerUrl}
                    onChange={(e) => handleChange('trailerUrl', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories */}
          <TabsContent value="categories" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Categories</CardTitle>
                <CardDescription>Select one or more categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {categories.map(category => (
                    <label
                      key={category.id}
                      className={cn(
                        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm cursor-pointer transition-colors',
                        formData.categoryIds.includes(category.id)
                          ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={formData.categoryIds.includes(category.id)}
                        onChange={(e) => handleChange('categoryIds', e.target.checked
                          ? [...formData.categoryIds, category.id]
                          : formData.categoryIds.filter(cid => cid !== category.id))}
                        className="sr-only"
                      />
                      {category.name}
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Episodes */}
          <TabsContent value="episodes" className="space-y-6 mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Episodes</CardTitle>
                <Button variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Episode
                </Button>
              </CardHeader>
              <CardContent>
                {video.episodes.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Tv className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No episodes yet. Add episodes to this series.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {video.episodes.map(episode => (
                      <div
                        key={episode.id}
                        className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-gray-700"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-gray-400 font-mono text-sm">
                            S{episode.seasonNumber.toString().padStart(2, '0')}E{episode.episodeNumber.toString().padStart(2, '0')}
                          </span>
                          <div>
                            <p className="font-medium text-white">{episode.title}</p>
                            <p className="text-sm text-gray-400">
                              {episode.duration ? `${episode.duration} min` : 'No duration'}
                              {episode.status && ` • ${episode.status}`}
                              {episode.isFree && ' • Free'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">Edit</Button>
                          <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Actions */}
        <div className="flex items-center justify-between border-t border-gray-800 pt-6">
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
            Delete Content
          </Button>
          <div className="flex items-center gap-4">
            <Button type="button" variant="outline" onClick={() => router.push(`/watch/${video.slug}`)}>
              <Eye className="w-4 h-4 mr-2" />
              View on Site
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}