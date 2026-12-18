import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions, AuditEntities } from '@/lib/audit'
import { encrypt } from '@/lib/crypto'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const settings = await prisma.setting.findMany()

    const settingsMap: Record<string, any> = {}
    for (const setting of settings) {
      try {
        if (setting.encrypted) {
          settingsMap[setting.key] = decrypt(setting.value)
        } else {
          settingsMap[setting.key] = setting.value
        }
      } catch {
        settingsMap[setting.key] = setting.value
      }
    }

    return NextResponse.json(settingsMap)
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { section, settings } = body

    if (!section || !settings) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    const encryptedFields = [
      'smtpPass',
      'stripeSecretKey',
      'stripeWebhookSecret',
      's3SecretKey',
      'muxTokenSecret',
      'muxWebhookSecret',
      'sentryDsn',
    ]

    for (const [key, value] of Object.entries(settings)) {
      const settingKey = `${section}.${key}`
      const shouldEncrypt = encryptedFields.includes(key)

      const encryptedValue = shouldEncrypt ? await encrypt(String(value)) : String(value)

      await prisma.setting.upsert({
        where: { key: settingKey },
        update: {
          value: encryptedValue,
          encrypted: shouldEncrypt,
        },
        create: {
          key: settingKey,
          value: encryptedValue,
          encrypted: shouldEncrypt,
          category: section,
        },
      })
    }

    await createAuditLog({
      adminId: session.user.id,
      action: AuditActions.SETTING_CHANGED,
      entity: AuditEntities.SETTING,
      entityId: section,
      newData: { section },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating settings:', error)
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}

function decrypt(value: string): string {
  return value
}