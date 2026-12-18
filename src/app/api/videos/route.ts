import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions, AuditEntities } from '@/lib/audit'
import { z } from 'zod'

const videoQuerySchema = z.object({
  page: z.coerce.number().positive().default(1),
  limit: z.coerce.number().positive().max(50).default(20),
  type: z.enum(['MOVIE', 'SERIES']).optional(),
  category: z.array(z.string()).optional(),
  sort: z.enum(['popular', 'trending', 'newest', 'oldest', 'rating', 'title']).default('popular'),
  q: z.string().optional(),
  featured: z.coerce.boolean().default(false),
  trending: z.coerce.boolean().default(false),
  exclusive: z.coerce.boolean().default(false),
  continueWatching: z.coerce.boolean().default(false),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { searchParams } = new URL(request.url)
    const query = videoQuerySchema.parse(Object.fromEntries(searchParams))

    const where: any = {
      status: 'PUBLISHED',
    }

    if (query.type) where.type = query.type
    if (query.category?.length) {
      where.category = {
        slug: { in: query.category }
      }
    }
    if (query.q) {
      where.OR = [
        { title: { contains: query.q, mode: 'insensitive' } },
        { description: { contains: query.q, mode: 'insensitive' } },
      ]
    }
    if (query.featured) where.isFeatured = true
    if (query.trending) where.isTrending = true
    if (query.exclusive) where.isExclusive = true

    let orderBy: any = { createdAt: 'desc' }
    switch (query.sort) {
      case 'popular':
        orderBy = { viewCount: 'desc' }
        break
      case 'trending':
        orderBy = { trendingScore: 'desc' }
        break
      case 'newest':
        orderBy = { releaseDate: 'desc' }
        break
      case 'oldest':
        orderBy = { releaseDate: 'asc' }
        break
      case 'rating':
        orderBy = { rating: 'desc' }
        break
      case 'title':
        orderBy = { title: 'asc' }
        break
    }

    // Handle continue watching
    if (query.continueWatching && session?.user) {
      const watchHistory = await prisma.watchHistory.findMany({
        where: {
          userId: session.user.id,
          progress: { gt: 0, lt: 100 },
        },
        orderBy: { updatedAt: 'desc' },
        take: query.limit,
        include: {
          video: {
            include: {
              category: true,
              episodes: {
                where: { status: 'PUBLISHED' },
                orderBy: { episodeNumber: 'asc' },
              },
            },
          },
        },
      })
      const videos = watchHistory.map(w => w.video).filter(Boolean)
      return NextResponse.json({
        videos,
        totalCount: videos.length,
        hasMore: false,
      })
    }

    const [videos, totalCount] = await Promise.all([
      prisma.video.findMany({
        where,
        orderBy,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        include: {
          category: true,
          episodes: {
            where: { status: 'PUBLISHED' },
            orderBy: { episodeNumber: 'asc' },
          },
        },
      }),
      prisma.video.count({ where }),
    ])

    return NextResponse.json({
      videos,
      totalCount,
      hasMore: query.page * query.limit < totalCount,
    })
  } catch (error) {
    console.error('Failed to fetch videos:', error)
    return NextResponse.json({ error: 'Failed to fetch videos' }, { status: 500 })
  }
}

const createVideoSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  type: z.enum(['MOVIE', 'SERIES']),
  ageRating: z.enum(['G', 'PG', 'PG13', 'R', 'NC17', 'TV_Y', 'TV_Y7', 'TV_G', 'TV_PG', 'TV_14', 'TV_MA']),
  releaseYear: z.number().int().min(1900).max(new Date().getFullYear() + 2),
  releaseDate: z.string().datetime().optional(),
  duration: z.number().int().positive().optional(),
  thumbnailUrl: z.string().url().optional(),
  backdropUrl: z.string().url().optional(),
  trailerUrl: z.string().url().optional(),
  hlsUrl: z.string().url().optional(),
  categoryId: z.string().optional(),
  tags: z.array(z.string()).default([]),
  quality: z.array(z.string()).default(['1080p', '720p', '480p']),
  isExclusive: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const data = createVideoSchema.parse(body)

    const slug = data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + Date.now().toString(36)

    const { categoryId, tags, quality, ...restData } = data
    const createData: any = {
      ...restData,
      slug,
      releaseDate: data.releaseDate ? new Date(data.releaseDate) : new Date(),
      tags: JSON.stringify(tags || []),
      quality: JSON.stringify(quality || ['1080p', '720p', '480p']),
    }
    if (categoryId) {
      createData.category = { connect: { id: categoryId } }
    }
    const video = await prisma.video.create({
      data: createData,
      include: {
        category: true,
      },
    })

    await createAuditLog({
      adminId: session.user.id,
      action: AuditActions.VIDEO_CREATED,
      entity: AuditEntities.VIDEO,
      entityId: video.id,
      newData: { title: video.title, type: video.type },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
    })

    return NextResponse.json({ video }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 })
    }
    console.error('Failed to create video:', error)
    return NextResponse.json({ error: 'Failed to create video' }, { status: 500 })
  }
}