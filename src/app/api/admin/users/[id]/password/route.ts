import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { createAuditLog, AuditActions, AuditEntities } from '@/lib/audit'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { password } = body

    if (!password || password.length < 12) {
      return NextResponse.json({ error: 'Password must be at least 12 characters' }, { status: 400 })
    }

    // Check if user exists
    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Prevent admins from changing other admin passwords unless super admin
    if ((user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // Hash new password
    const hashedPassword = await hashPassword(password)

    // Update password and revoke all sessions
    await prisma.$transaction([
      prisma.user.update({
        where: { id },
        data: {
          passwordHash: hashedPassword,
          // Force re-login by updating updatedAt
          updatedAt: new Date(),
        },
      }),
      // Delete all sessions for this user
      prisma.session.deleteMany({ where: { userId: id } }),
      // Delete all accounts (OAuth connections) for this user
      prisma.account.deleteMany({ where: { userId: id } }),
    ])

    // Audit log
    await createAuditLog({
      adminId: session.user.id,
      action: AuditActions.PASSWORD_CHANGED,
      entity: AuditEntities.USER,
      entityId: id,
      newData: { targetUserEmail: user.email },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error changing user password:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}