import { prisma } from './prisma'

export interface AuditLogInput {
  userId?: string
  adminId?: string
  action: string
  entity: string
  entityId?: string
  oldData?: Record<string, unknown>
  newData?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
}

export async function createAuditLog(input: AuditLogInput) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId,
        adminId: input.adminId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        oldData: input.oldData ? JSON.stringify(input.oldData) : null,
        newData: input.newData ? JSON.stringify(input.newData) : null,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      },
    })
  } catch (error) {
    console.error('Failed to create audit log:', error)
  }
}

export const AuditActions = {
  // Auth
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  LOGIN_FAILED: 'LOGIN_FAILED',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
  TWO_FACTOR_ENABLED: 'TWO_FACTOR_ENABLED',
  TWO_FACTOR_DISABLED: 'TWO_FACTOR_DISABLED',
  BACKUP_CODES_GENERATED: 'BACKUP_CODES_GENERATED',
  BACKUP_CODE_USED: 'BACKUP_CODE_USED',
  SESSION_REVOKED: 'SESSION_REVOKED',
  ALL_SESSIONS_REVOKED: 'ALL_SESSIONS_REVOKED',

  // User Management
  USER_CREATED: 'USER_CREATED',
  USER_UPDATED: 'USER_UPDATED',
  USER_DELETED: 'USER_DELETED',
  USER_ROLE_CHANGED: 'USER_ROLE_CHANGED',
  USER_SUSPENDED: 'USER_SUSPENDED',
  USER_UNSUSPENDED: 'USER_UNSUSPENDED',
  INVITATION_CREATED: 'INVITATION_CREATED',
  INVITATION_USED: 'INVITATION_USED',
  INVITATION_EXPIRED: 'INVITATION_EXPIRED',

  // Video Management
  VIDEO_CREATED: 'VIDEO_CREATED',
  VIDEO_UPDATED: 'VIDEO_UPDATED',
  VIDEO_DELETED: 'VIDEO_DELETED',
  VIDEO_PUBLISHED: 'VIDEO_PUBLISHED',
  VIDEO_ARCHIVED: 'VIDEO_ARCHIVED',
  VIDEO_FEATURED: 'VIDEO_FEATURED',
  VIDEO_UNFEATURED: 'VIDEO_UNFEATURED',

  // Category Management
  CATEGORY_CREATED: 'CATEGORY_CREATED',
  CATEGORY_UPDATED: 'CATEGORY_UPDATED',
  CATEGORY_DELETED: 'CATEGORY_DELETED',

  // Subscription
  SUBSCRIPTION_CREATED: 'SUBSCRIPTION_CREATED',
  SUBSCRIPTION_UPDATED: 'SUBSCRIPTION_UPDATED',
  SUBSCRIPTION_CANCELLED: 'SUBSCRIPTION_CANCELLED',
  SUBSCRIPTION_EXPIRED: 'SUBSCRIPTION_EXPIRED',
  PAYMENT_SUCCEEDED: 'PAYMENT_SUCCEEDED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',

  // Settings
  SETTING_CHANGED: 'SETTING_CHANGED',
  SECURITY_SETTING_CHANGED: 'SECURITY_SETTING_CHANGED',

  // Device
  DEVICE_REGISTERED: 'DEVICE_REGISTERED',
  DEVICE_REVOKED: 'DEVICE_REVOKED',
  DEVICE_TRUSTED: 'DEVICE_TRUSTED',
} as const

export const AuditEntities = {
  USER: 'USER',
  VIDEO: 'VIDEO',
  CATEGORY: 'CATEGORY',
  EPISODE: 'EPISODE',
  SUBSCRIPTION: 'SUBSCRIPTION',
  INVITATION: 'INVITATION',
  SESSION: 'SESSION',
  DEVICE: 'DEVICE',
  SETTING: 'SETTING',
  SYSTEM: 'SYSTEM',
} as const