import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions, AuditEntities } from '@/lib/audit'
import { z } from 'zod'

const updateVideoSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  type: z.enum(['MOVIE', 'SERIES']).optional(),
  ageRating: z.enum(['G', 'PG', 'PG13', 'R', 'NC17', 'TV_Y', 'TV_Y7', 'TV_G', 'TV_PG', 'TV_14', 'TV_MA']).optional(),
  releaseYear: z.number().int().min(1900).max(new Date().getFullYear() + 2).optional(),
  releaseDate: z.string().datetime().optional(),
  duration: z.number().int().positive().optional(),
  thumbnailUrl: z.string().url().optional(),
  backdropUrl: z.string().url().optional(),
  trailerUrl: z.string().url().optional(),
  hlsUrl: z.string().url().optional(),
  categoryId: z.string().optional(),
  isExclusive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isTrending: z.boolean().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const session = await getServerSession(authOptions)

    const video = await prisma.video.findUnique({
      where: { slug },
      include: {
        category: true,
        episodes: {
          where: { status: 'PUBLISHED' },
          orderBy: { episodeNumber: 'asc' },
        },
        _count: {
          select: { favorites: true, ratings: true, watchHistory: true },
        },
      },
    })

    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    }

    if (video.status !== 'PUBLISHED' && (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN'))) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    }

    // Increment view count
    await prisma.video.update({
      where: { id: video.id },
      data: { viewCount: { increment: 1 } },
    })

    let userProgress = null
    let userRating = null
    let isFavorite = false

    if (session?.user) {
      const [history, rating, favorite] = await Promise.all([
        prisma.watchHistory.findUnique({
          where: {
            userId_videoId_episodeId: { userId: session.user.id, videoId: video.id, episodeId: null } as any
          },
        }),
        prisma.rating.findUnique({
          where: { userId_videoId: { userId: session.user.id, videoId: video.id } },
        }),
        prisma.favorite.findUnique({
          where: { userId_videoId: { userId: session.user.id, videoId: video.id } },
        }),
      ])
      userProgress = history?.progress || 0
      userRating = rating?.score || null
      isFavorite = !!favorite
    }

    return NextResponse.json({
      video: {
        ...video,
        userProgress,
        userRating,
        isFavorite,
      },
    })
  } catch (error) {
    console.error('Failed to fetch video:', error)
    return NextResponse.json({ error: 'Failed to fetch video' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { slug } = await params
    const body = await request.json()
    const data = updateVideoSchema.parse(body)

    const video = await prisma.video.findUnique({ where: { slug } })
    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    }

    const { categoryId, ...updateData } = data
    const updatedVideo = await prisma.video.update({
      where: { id: video.id },
      data: {
        ...updateData,
        releaseDate: data.releaseDate ? new Date(data.releaseDate) : undefined,
        category: categoryId ? {
          connect: { id: categoryId }
        } : undefined,
      },
      include: { category: true },
    })

    await createAuditLog({
      userId: session.user.id,
      action: AuditActions.VIDEO_UPDATED,
      entity: AuditEntities.VIDEO,
      entityId: video.id,
      newData: data,
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
    })

    return NextResponse.json({ video: updatedVideo })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 })
    }
    console.error('Failed to update video:', error)
    return NextResponse.json({ error: 'Failed to update video' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { slug } = await params
    const video = await prisma.video.findUnique({ where: { slug } })
    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    }

    await prisma.video.delete({ where: { id: video.id } })

    await createAuditLog({
      userId: session.user.id,
      action: AuditActions.VIDEO_DELETED,
      entity: AuditEntities.VIDEO,
      entityId: video.id,
      oldData: { title: video.title },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete video:', error)
    return NextResponse.json({ error: 'Failed to delete video' }, { status: 500 })
  }
}