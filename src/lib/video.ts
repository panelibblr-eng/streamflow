import Mux from '@mux/mux-node'
import crypto from 'crypto'
import { prisma } from './prisma'
import { createAuditLog, AuditActions, AuditEntities } from './audit'

const mux = new Mux({
  tokenId: process.env.MUX_TOKEN_ID!,
  tokenSecret: process.env.MUX_TOKEN_SECRET!,
})

export function verifyMuxWebhook(payload: string, signature: string, secret: string): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
}

export interface VideoUploadInput {
  title: string
  description?: string
  shortDescription?: string
  categoryId: string
  ageRating?: string
  tags?: string[]
  cast?: Array<{ name: string; role: string; imageUrl?: string }>
  crew?: Array<{ name: string; role: string }>
  allowDownload?: boolean
  thumbnailFile?: File
  bannerFile?: File
  videoFile: File
}

export interface MuxAsset {
  id: string
  objectType: string
  status: string
  duration?: number
  playback_ids: Array<{ id: string; policy: string }>
  master_access: string
  created_at: string
  aspect_ratio?: string
  mp4_support?: string
  [key: string]: unknown
}

export async function createDirectUpload(
  corsOrigin: string,
  maxDurationSeconds = 3600 * 4, // 4 hours
  test = false
) {
  const upload = await mux.video.uploads.create({
    new_asset_settings: {
      playback_policy: ['public'],
      max_duration_seconds: maxDurationSeconds,
      test,
    },
    cors_origin: corsOrigin,
  } as any)

  // Return in the format expected by the upload route
  return {
    url: upload.url,
    asset_id: upload.id,
    timeout: upload.timeout,
  }
}

export async function getAsset(assetId: string): Promise<MuxAsset | null> {
  try {
    const asset = await mux.video.assets.retrieve(assetId)
    return asset as unknown as MuxAsset
  } catch {
    return null
  }
}

export async function createPlaybackId(assetId: string, policy: 'public' | 'signed' = 'public') {
  return mux.video.assets.createPlaybackId(assetId, { policy })
}

export async function deletePlaybackId(assetId: string, playbackId: string) {
  return mux.video.assets.deletePlaybackId(assetId, playbackId)
}

export async function deleteAsset(assetId: string) {
  return mux.video.assets.delete(assetId)
}

export function getStreamUrl(playbackId: string): string {
  return `https://stream.mux.com/${playbackId}.m3u8`
}

export function getThumbnailUrl(playbackId: string, time = 0, width = 1280): string {
  return `https://image.mux.com/${playbackId}/thumbnail.jpg?time=${time}&width=${width}`
}

export function getAnimatedGifUrl(playbackId: string, time = 5, duration = 5, width = 320): string {
  return `https://image.mux.com/${playbackId}/animated.gif?time=${time}&duration=${duration}&width=${width}`
}

export function getStoryboardUrl(playbackId: string): string {
  return `https://image.mux.com/${playbackId}/storyboard.vtt`
}

export async function updateAsset(assetId: string, data: { title?: string; description?: string }) {
  return mux.video.assets.update(assetId, {
    title: data.title,
    description: data.description,
  } as unknown as Record<string, string>)
}

export async function handleMuxWebhook(event: any, adminId?: string) {
  const { type, data } = event

  switch (type) {
    case 'video.asset.created': {
      await prisma.video.updateMany({
        where: { muxAssetId: data.id },
        data: { status: 'PROCESSING' },
      })
      break
    }

    case 'video.asset.ready': {
      const asset = await getAsset(data.id)
      if (!asset) break

      const playbackId = (asset.playback_ids as Array<{ id: string; policy: string }>).find(p => p.policy === 'public')?.id

      await prisma.video.updateMany({
        where: { muxAssetId: data.id },
        data: {
          status: 'READY',
          duration: asset.duration ? Math.round(asset.duration) : null,
          muxPlaybackId: playbackId,
          publishedAt: new Date(),
        },
      })

      if (adminId) {
        await createAuditLog({
          adminId,
          action: AuditActions.VIDEO_PUBLISHED,
          entity: AuditEntities.VIDEO,
          entityId: data.id,
          newData: { status: 'READY', duration: asset.duration },
        })
      }
      break
    }

    case 'video.asset.errored': {
      await prisma.video.updateMany({
        where: { muxAssetId: data.id },
        data: { status: 'FAILED' },
      })
      break
    }

    case 'video.asset.deleted': {
      await prisma.video.updateMany({
        where: { muxAssetId: data.id },
        data: { status: 'ARCHIVED' },
      })
      break
    }

    case 'video.upload.asset_created': {
      await prisma.video.updateMany({
        where: { muxAssetId: data.asset_id },
        data: { status: 'PROCESSING' },
      })
      break
    }

    case 'video.upload.cancelled': {
      await prisma.video.updateMany({
        where: { muxAssetId: data.asset_id },
        data: { status: 'ARCHIVED' },
      })
      break
    }
  }
}

export async function createSignedPlaybackUrl(playbackId: string, expiresIn = 3600): Promise<string> {
  try {
    const mux = new Mux({
      tokenId: process.env.MUX_TOKEN_ID!,
      tokenSecret: process.env.MUX_TOKEN_SECRET!,
    })

    const result = await mux.video.assets.createPlaybackId(playbackId, {
      policy: 'signed',
    })

    return `https://stream.mux.com/${result.id}.m3u8?token=${process.env.MUX_SIGNING_KEY_ID}`
  } catch {
    return `https://stream.mux.com/${playbackId}.m3u8`
  }
}

export function getVideoQualities(duration?: number): string[] {
  const qualities = ['SD_480p', 'HD_720p', 'FHD_1080p']
  if (duration && duration > 60) {
    qualities.push('UHD_4K')
  }
  return qualities
}

export async function trackVideoView(
  videoId: string,
  userId?: string,
  progress = 0,
  completed = false,
  deviceId?: string,
  ipAddress?: string
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.video.update({
      where: { id: videoId },
      data: {
        viewCount: { increment: 1 },
      },
    })

    if (userId) {
      await tx.watchHistory.upsert({
        where: {
          userId_videoId_episodeId: {
            userId,
            videoId,
            episodeId: null,
          } as any,
        },
        create: {
          userId,
          videoId,
          progress,
          completed,
          completedAt: completed ? new Date() : null,
          deviceId,
          ipAddress,
        },
        update: {
          progress,
          completed,
          completedAt: completed ? new Date() : null,
          lastWatchedAt: new Date(),
          deviceId,
          ipAddress,
        },
      })
    }
  })
}