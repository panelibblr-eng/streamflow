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

    const actions = await prisma.auditLog.groupBy({
      by: ['action'],
      _count: true,
      orderBy: { _count: { action: 'desc' } },
    })

    return NextResponse.json({
      actions: actions.map(a => ({ action: a.action, count: a._count })),
    })
  } catch (error) {
    console.error('Error fetching audit actions:', error)
    return NextResponse.json({ error: 'Failed to fetch audit actions' }, { status: 500 })
  }
}