import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || '30d'

    const daysMap: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 }
    const days = daysMap[period] || 30
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

    const [
      totalViews,
      totalWatchTime,
      uniqueViewers,
      avgWatchTime,
      viewsOverTime,
      usersOverTime,
      topVideos,
      topCategories,
      deviceBreakdown,
      subscriptionBreakdown,
    ] = await Promise.all([
      prisma.video.aggregate({ _sum: { viewCount: true } }),
      prisma.watchHistory.aggregate({
        where: { updatedAt: { gte: startDate } },
        _sum: { progress: true },
      }),
      prisma.watchHistory.groupBy({
        by: ['userId'],
        where: { updatedAt: { gte: startDate } },
        _count: true,
      }),
      prisma.watchHistory.aggregate({
        where: { updatedAt: { gte: startDate } },
        _avg: { progress: true },
      }),
      prisma.watchHistory.findMany({
        where: { updatedAt: { gte: startDate } },
        select: { updatedAt: true },
        orderBy: { updatedAt: 'asc' },
      }),
      prisma.user.findMany({
        where: { createdAt: { gte: startDate } },
        select: { createdAt: true },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.video.findMany({
        take: 10,
        orderBy: { viewCount: 'desc' },
        select: { id: true, title: true, slug: true, viewCount: true, thumbnailUrl: true, type: true },
      }),
      prisma.category.findMany({
        include: {
          _count: { select: { videos: true } },
          videos: { select: { viewCount: true } },
        },
      }),
      prisma.device.groupBy({
        by: ['deviceType'],
        where: { lastActiveAt: { gte: startDate } },
        _count: true,
      }),
      prisma.user.groupBy({
        by: ['subscriptionTier'],
        _count: true,
      }),
    ])

    // Aggregate views over time by day
    const viewsByDay: Record<string, number> = {}
    viewsOverTime.forEach(v => {
      const date = v.updatedAt.toISOString().split('T')[0]
      viewsByDay[date] = (viewsByDay[date] || 0) + 1
    })
    const viewsOverTimeArray = Object.entries(viewsByDay).map(([date, views]) => ({ date, views }))

    // Aggregate users over time by day
    const usersByDay: Record<string, number> = {}
    usersOverTime.forEach(u => {
      const date = u.createdAt.toISOString().split('T')[0]
      usersByDay[date] = (usersByDay[date] || 0) + 1
    })
    const usersOverTimeArray = Object.entries(usersByDay).map(([date, users]) => ({ date, users }))

    const categoriesWithViews = topCategories.map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      videoCount: cat._count.videos,
      totalViews: cat.videos.reduce((sum, v) => sum + v.viewCount, 0),
    })).sort((a, b) => b.totalViews - a.totalViews)

    return NextResponse.json({
      overview: {
        totalViews: totalViews._sum.viewCount || 0,
        totalWatchTime: totalWatchTime._sum.progress || 0,
        uniqueViewers: uniqueViewers.length,
        avgWatchTime: avgWatchTime._avg.progress || 0,
      },
      viewsOverTime: viewsOverTimeArray,
      usersOverTime: usersOverTimeArray,
      topVideos,
      topCategories: categoriesWithViews,
      deviceBreakdown: deviceBreakdown.map(d => ({ type: d.deviceType, count: d._count })),
      subscriptionBreakdown: subscriptionBreakdown.map(s => ({ tier: s.subscriptionTier, count: s._count })),
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}