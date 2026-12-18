import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const [
      totalUsers,
      totalVideos,
      totalViews,
      activeSubscriptions,
      recentSignups,
      videosByStatus,
      usersByRole,
      usersByTier,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.video.count(),
      prisma.video.aggregate({ _sum: { viewCount: true } }),
      prisma.user.count({
        where: { subscriptionTier: { in: ['PREMIUM', 'VIP'] } },
      }),
      prisma.user.count({
        where: {
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      }),
      prisma.video.groupBy({
        by: ['status'],
        _count: true,
      }),
      prisma.user.groupBy({
        by: ['role'],
        _count: true,
      }),
      prisma.user.groupBy({
        by: ['subscriptionTier'],
        _count: true,
      }),
    ])

    return NextResponse.json({
      totalUsers,
      totalVideos,
      totalViews: totalViews._sum.viewCount || 0,
      activeSubscriptions,
      recentSignups,
      videosByStatus: videosByStatus.reduce((acc, item) => ({ ...acc, [item.status]: item._count }), {}),
      usersByRole: usersByRole.reduce((acc, item) => ({ ...acc, [item.role]: item._count }), {}),
      usersByTier: usersByTier.reduce((acc, item) => ({ ...acc, [item.subscriptionTier]: item._count }), {}),
    })
  } catch (error) {
    console.error('Error fetching admin stats:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}