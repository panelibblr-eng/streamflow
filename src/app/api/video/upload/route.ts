import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { createDirectUpload, getAsset } from '@/lib/video'
import { createAuditLog, AuditActions, AuditEntities } from '@/lib/audit'
import { z } from 'zod'

const createUploadSchema = z.object({
  videoId: z.string().optional(),
  title: z.string().min(1).max(255).optional(),
  corsOrigin: z.string().url().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const data = createUploadSchema.parse(body)

    const corsOrigin = data.corsOrigin || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    const upload = await createDirectUpload(corsOrigin)

    await createAuditLog({
      adminId: session.user.id,
      action: AuditActions.VIDEO_CREATED,
      entity: AuditEntities.VIDEO,
      entityId: upload.asset_id,
      newData: { title: data.title },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
    })

    return NextResponse.json({
      uploadUrl: upload.url,
      assetId: upload.asset_id,
      timeout: upload.timeout,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 })
    }
    console.error('Failed to create upload:', error)
    return NextResponse.json({ error: 'Failed to create upload' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const assetId = searchParams.get('assetId')

    if (!assetId) {
      return NextResponse.json({ error: 'Asset ID required' }, { status: 400 })
    }

    const asset = await getAsset(assetId)

    if (!asset) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
    }

    return NextResponse.json({
      asset: {
        id: asset.id,
        status: asset.status,
        duration: asset.duration,
        aspectRatio: asset.aspect_ratio,
        playbackIds: asset.playback_ids,
        mp4Support: asset.mp4_support,
        masterAccess: asset.master_access,
        createdAt: asset.created_at,
      },
    })
  } catch (error) {
    console.error('Failed to fetch asset:', error)
    return NextResponse.json({ error: 'Failed to fetch asset' }, { status: 500 })
  }
}