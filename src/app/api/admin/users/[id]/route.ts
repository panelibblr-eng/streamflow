import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions, AuditEntities } from '@/lib/audit'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        subscriptionTier: true,
        banned: true,
        emailVerified: true,
        twoFactorEnabled: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { devices: true, watchHistory: true, favorites: true, invitations: true },
        },
        devices: {
          select: {
            id: true,
            name: true,
            deviceType: true,
            browser: true,
            os: true,
            ipAddress: true,
            isTrusted: true,
            lastActiveAt: true,
          },
          orderBy: { lastActiveAt: 'desc' },
          take: 10,
        },
        watchHistory: {
          select: {
            id: true,
            progress: true,
            completed: true,
            video: { select: { id: true, title: true, slug: true } },
            lastWatchedAt: true,
          },
          orderBy: { updatedAt: 'desc' },
          take: 20,
        },
        invitations: {
          select: {
            id: true,
            email: true,
            role: true,
            usedAt: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { name, email, role, subscriptionTier, banned, twoFactorEnabled } = body

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { id } })
    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Prevent modifying super admins unless you are super admin
    if (existingUser.role === 'SUPER_ADMIN' && session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // Prevent promoting to super admin unless you are super admin
    if (role === 'SUPER_ADMIN' && session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // Check email uniqueness if changing
    if (email && email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({ where: { email } })
      if (emailExists) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
      }
    }

    // Prepare update data
    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (email !== undefined) updateData.email = email
    if (role !== undefined) updateData.role = role
    if (subscriptionTier !== undefined) updateData.subscriptionTier = subscriptionTier
    if (banned !== undefined) {
      updateData.banned = banned
    }
    if (twoFactorEnabled !== undefined) updateData.twoFactorEnabled = twoFactorEnabled

    // If banning, also revoke sessions
    if (banned === true && !existingUser.banned) {
      await prisma.session.deleteMany({ where: { userId: id } })
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        subscriptionTier: true,
        banned: true,
        banReason: true,
        twoFactorEnabled: true,
        updatedAt: true,
      },
    })

    // Audit log
    await createAuditLog({
      adminId: session.user.id,
      action: AuditActions.USER_UPDATED,
      entity: AuditEntities.USER,
      entityId: id,
      oldData: { email: existingUser.email, role: existingUser.role, banned: existingUser.banned },
      newData: updateData,
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
    })

    return NextResponse.json(user)
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized - Super Admin required' }, { status: 401 })
    }

    const { id } = await params

    // Check if user exists
    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Prevent deleting super admins
    if (user.role === 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Cannot delete Super Admin' }, { status: 403 })
    }

    // Prevent deleting yourself
    if (user.id === session.user.id) {
      return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 })
    }

    // Delete user (cascades to related records)
    await prisma.user.delete({ where: { id } })

    await createAuditLog({
      adminId: session.user.id,
      action: AuditActions.USER_DELETED,
      entity: AuditEntities.USER,
      entityId: id,
      oldData: { email: user.email, role: user.role },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 })
  }
}