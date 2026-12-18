import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { AuditActions } from '@/lib/audit'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const now = new Date()
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const [
      totalLogs,
      logs24h,
      logs7d,
      failedLogins,
      lockedAccounts,
      activeDevices,
      topActions,
      topUsers,
      recentFailedLogins,
    ] = await Promise.all([
      prisma.auditLog.count(),
      prisma.auditLog.count({ where: { createdAt: { gte: last24h } } }),
      prisma.auditLog.count({ where: { createdAt: { gte: last7d } } }),
      prisma.auditLog.count({
        where: {
          action: AuditActions.LOGIN_FAILED,
          createdAt: { gte: last24h },
        },
      }),
      prisma.user.count({ where: { lockedUntil: { gt: now } } }),
      prisma.device.count({ where: { lastActiveAt: { gte: last7d } } }),
      prisma.auditLog.groupBy({
        by: ['action'],
        where: { createdAt: { gte: last7d } },
        _count: true,
        orderBy: { _count: { action: 'desc' } },
        take: 10,
      }),
      prisma.auditLog.groupBy({
        by: ['userId'],
        where: { createdAt: { gte: last7d }, userId: { not: null } },
        _count: true,
        orderBy: { _count: { userId: 'desc' } },
        take: 10,
      }),
      prisma.auditLog.findMany({
        where: { action: AuditActions.LOGIN_FAILED, createdAt: { gte: last24h } },
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ])

    const topUserIds = topUsers.map(u => u.userId).filter(Boolean) as string[]
    const topUserDetails = await prisma.user.findMany({
      where: { id: { in: topUserIds } },
      select: { id: true, name: true, email: true },
    })

    const topUsersWithDetails = topUsers.map(u => ({
      ...u,
      user: topUserDetails.find(user => user.id === u.userId),
    }))

    return NextResponse.json({
      overview: {
        totalLogs,
        logs24h,
        logs7d,
        failedLogins24h: failedLogins,
        lockedAccounts,
        activeDevices,
      },
      topActions: topActions.map(a => ({ action: a.action, count: a._count })),
      topUsers: topUsersWithDetails.map(u => ({ ...u, count: u._count })),
      recentFailedLogins,
    })
  } catch (error) {
    console.error('Error fetching security stats:', error)
    return NextResponse.json({ error: 'Failed to fetch security stats' }, { status: 500 })
  }
}