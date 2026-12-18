import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions, AuditEntities } from '@/lib/audit'
import { hashPassword, createInvitation, sendInvitationEmail } from '@/lib/auth'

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
    const role = searchParams.get('role') || ''
    const tier = searchParams.get('tier') || ''
    const banned = searchParams.get('banned') || ''
    const sort = searchParams.get('sort') || 'createdAt'
    const order = searchParams.get('order') || 'desc'

    const skip = (page - 1) * limit

    const where: any = {}
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (role) where.role = role
    if (tier) where.subscriptionTier = tier
    if (banned !== '') where.banned = banned === 'true'

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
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
          lastLoginAt: true,
          _count: { select: { devices: true, watchHistory: true, favorites: true } },
        },
        orderBy: { [sort]: order },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ])

    return NextResponse.json({
      users,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Error fetching admin users:', error)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, email, password, role, subscriptionTier, sendInvitation } = body

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
    }

    // If sending invitation, create invitation instead of user
    if (sendInvitation) {
      const invitation = await createInvitation(
        email,
        session.user.id,
        role || 'USER'
      )

      // Send invitation email
      await sendInvitationEmail(invitation)

      await createAuditLog({
        adminId: session.user.id,
        action: AuditActions.INVITATION_CREATED,
        entity: AuditEntities.USER,
        entityId: invitation.id,
        newData: { email, role: role || 'USER', type: 'invitation' },
      })

      return NextResponse.json({ ...invitation, type: 'invitation' }, { status: 201 })
    }

    // Create user directly
    if (!password) {
      return NextResponse.json({ error: 'Password is required when not sending invitation' }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashedPassword,
        role: role || 'USER',
        subscriptionTier: subscriptionTier || 'FREE',
        banned: false,
        emailVerified: new Date(),
        backupCodes: '[]',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        subscriptionTier: true,
        banned: true,
        createdAt: true,
      },
    })

    await createAuditLog({
      adminId: session.user.id,
      action: AuditActions.USER_CREATED,
      entity: AuditEntities.USER,
      entityId: user.id,
      newData: { email, role: user.role },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
  }
}