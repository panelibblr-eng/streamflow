import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions, AuditEntities } from '@/lib/audit'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const type = searchParams.get('type') || ''
    const category = searchParams.get('category') || ''
    const sort = searchParams.get('sort') || 'createdAt'
    const order = searchParams.get('order') || 'desc'

    const skip = (page - 1) * limit

    const where: any = {}
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (status) where.status = status
    if (type) where.type = type
    if (category) where.categoryId = category

    const [videos, total] = await Promise.all([
      prisma.video.findMany({
        where,
        include: {
          category: true,
          episodes: { orderBy: { episodeNumber: 'asc' }, take: 5 },
          _count: { select: { episodes: true, favorites: true, ratings: true } },
        },
        orderBy: { [sort]: order },
        skip,
        take: limit,
      }),
      prisma.video.count({ where }),
    ])

    return NextResponse.json({
      videos,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Error fetching admin content:', error)
    return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { title, description, type, status, categoryId, thumbnailUrl, bannerUrl, trailerUrl, releaseYear, duration, ageRating, tags, isFeatured, isExclusive } = body

    if (!title || !type) {
      return NextResponse.json({ error: 'Title and type are required' }, { status: 400 })
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    const existingSlug = await prisma.video.findUnique({ where: { slug } })
    const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug

    const videoData: any = {
        title,
        slug: finalSlug,
        description,
        type,
        status: status || 'DRAFT',
        thumbnailUrl,
        bannerUrl,
        trailerUrl,
        releaseYear: releaseYear ? parseInt(releaseYear) : null,
        duration: duration ? parseInt(duration) : null,
        ageRating: ageRating || 'TV-MA',
        tags: tags || [],
        isFeatured: isFeatured || false,
        isExclusive: isExclusive || false,
        quality: '["1080p", "720p", "480p"]',
      }

      if (categoryId) {
        videoData.category = { connect: { id: categoryId } }
      }

      const video = await prisma.video.create({
        data: videoData,
        include: {
          category: true,
        },
      })

    await createAuditLog({
      adminId: session.user.id,
      action: AuditActions.VIDEO_CREATED,
      entity: AuditEntities.VIDEO,
      entityId: video.id,
      newData: { title, type, status: status || 'DRAFT' },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
    })

    return NextResponse.json(video, { status: 201 })
  } catch (error) {
    console.error('Error creating video:', error)
    return NextResponse.json({ error: 'Failed to create video' }, { status: 500 })
  }
}