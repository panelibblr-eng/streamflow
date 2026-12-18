import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from './prisma'
import { verifyPassword, verifyToken, createAccessToken, createRefreshToken, recordLoginAttempt, isAccountLocked, verifyBackupCode } from './auth'
import { createAuditLog, AuditActions, AuditEntities } from './audit'
import speakeasy from 'speakeasy'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as NextAuthOptions['adapter'],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // 24 hours
  },
  cookies: {
    sessionToken: {
      name: '__session',
      options: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        domain: process.env.NODE_ENV === 'production' ? '.streamflow-project.com' : undefined,
      },
    },
    callbackUrl: {
      name: '__callback',
      options: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      },
    },
    csrfToken: {
      name: '__csrf',
      options: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      },
    },
  },
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
    newUser: '/auth/welcome',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        twoFactorToken: { label: '2FA Token', type: 'text' },
        backupCode: { label: 'Backup Code', type: 'text' },
        deviceId: { label: 'Device ID', type: 'text' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required')
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
        })

        if (!user || !user.passwordHash) {
          const headers = req.headers as Headers
          await createAuditLog({
            action: AuditActions.LOGIN_FAILED,
            entity: AuditEntities.USER,
            entityId: credentials.email,
            ipAddress: headers.get('x-forwarded-for') || 'unknown',
            userAgent: headers.get('user-agent') || 'unknown',
            newData: { reason: 'User not found' },
          })
          throw new Error('Invalid credentials')
        }

        if (isAccountLocked(user)) {
          await createAuditLog({
            userId: user.id,
            action: AuditActions.LOGIN_FAILED,
            entity: AuditEntities.USER,
            entityId: user.id,
            ipAddress: (req.headers as Headers).get('x-forwarded-for') || 'unknown',
            userAgent: (req.headers as Headers).get('user-agent') || 'unknown',
            newData: { reason: 'Account locked' },
          })
          throw new Error('Account temporarily locked. Try again later.')
        }

        const isValid = await verifyPassword(credentials.password, user.passwordHash)

        if (!isValid) {
          await recordLoginAttempt(user.id, false,
            (req.headers as Headers).get('x-forwarded-for') || 'unknown',
            (req.headers as Headers).get('user-agent') || 'unknown'
          )

          await createAuditLog({
            userId: user.id,
            action: AuditActions.LOGIN_FAILED,
            entity: AuditEntities.USER,
            entityId: user.id,
            ipAddress: (req.headers as Headers).get('x-forwarded-for') || 'unknown',
            userAgent: (req.headers as Headers).get('user-agent') || 'unknown',
            newData: { reason: 'Invalid password' },
          })

          throw new Error('Invalid credentials')
        }

        // Check 2FA
        if (user.twoFactorEnabled) {
          const twoFactorToken = credentials.twoFactorToken
          const backupCode = credentials.backupCode

          if (twoFactorToken) {
            const valid = speakeasy.totp.verify({
              secret: user.twoFactorSecret!,
              encoding: 'base32',
              token: twoFactorToken,
              window: 1,
            })

            if (!valid) {
              await createAuditLog({
                userId: user.id,
                action: AuditActions.LOGIN_FAILED,
                entity: AuditEntities.USER,
                entityId: user.id,
                ipAddress: (req.headers as Headers).get('x-forwarded-for') || 'unknown',
                userAgent: (req.headers as Headers).get('user-agent') || 'unknown',
                newData: { reason: 'Invalid 2FA token' },
              })
              throw new Error('Invalid 2FA token')
            }
          } else if (backupCode) {
            const backupCodesArray = JSON.parse(user.backupCodes || '[]')
            const { valid, remainingCodes } = verifyBackupCode(backupCode, backupCodesArray)

            if (!valid) {
              await createAuditLog({
                userId: user.id,
                action: AuditActions.LOGIN_FAILED,
                entity: AuditEntities.USER,
                entityId: user.id,
                ipAddress: (req.headers as Headers).get('x-forwarded-for') || 'unknown',
                userAgent: (req.headers as Headers).get('user-agent') || 'unknown',
                newData: { reason: 'Invalid backup code' },
              })
              throw new Error('Invalid backup code')
            }

            // Update backup codes
            await prisma.user.update({
              where: { id: user.id },
              data: { backupCodes: JSON.stringify(remainingCodes) },
            })

            await createAuditLog({
              userId: user.id,
              action: AuditActions.BACKUP_CODE_USED,
              entity: AuditEntities.USER,
              entityId: user.id,
              ipAddress: (req.headers as Headers).get('x-forwarded-for') || 'unknown',
              userAgent: (req.headers as Headers).get('user-agent') || 'unknown',
            })
          } else {
            throw new Error('2FA_REQUIRED')
          }
        }

        await recordLoginAttempt(user.id, true,
          (req.headers as Headers).get('x-forwarded-for') || 'unknown',
          (req.headers as Headers).get('user-agent') || 'unknown'
        )

        await createAuditLog({
          userId: user.id,
          action: AuditActions.LOGIN,
          entity: AuditEntities.USER,
          entityId: user.id,
          ipAddress: (req.headers as Headers).get('x-forwarded-for') || 'unknown',
          userAgent: (req.headers as Headers).get('user-agent') || 'unknown',
        })

        // Create device if provided
        if (credentials.deviceId) {
          await prisma.device.upsert({
            where: { id: credentials.deviceId },
            create: {
              id: credentials.deviceId,
              userId: user.id,
              name: parseUserAgent((req.headers as Headers).get('user-agent') || ''),
              deviceType: getDeviceType((req.headers as Headers).get('user-agent') || ''),
              browser: getBrowser((req.headers as Headers).get('user-agent') || ''),
              os: getOS((req.headers as Headers).get('user-agent') || ''),
            },
            update: {
              lastActiveAt: new Date(),
            },
          })
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          subscriptionTier: user.subscriptionTier,
          twoFactorEnabled: user.twoFactorEnabled,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.subscriptionTier = user.subscriptionTier
        token.twoFactorEnabled = user.twoFactorEnabled
      }

      if (trigger === 'update' && session) {
        token.subscriptionTier = session.subscriptionTier ?? token.subscriptionTier
        token.role = session.role ?? token.role
      }

      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id
        session.user.role = token.role
        session.user.subscriptionTier = token.subscriptionTier
        session.user.twoFactorEnabled = token.twoFactorEnabled
      }
      return session
    },
  },
  events: {
    async signOut({ token }) {
      if (token?.id) {
        await createAuditLog({
          userId: token.id as string,
          action: AuditActions.LOGOUT,
          entity: AuditEntities.USER,
          entityId: token.id as string,
        })
      }
    },
  },
  debug: process.env.NODE_ENV === 'development',
}

// Admin auth options (stricter)
export const adminAuthOptions: NextAuthOptions = {
  ...authOptions,
  pages: {
    signIn: '/admin/auth/signin',
    signOut: '/admin/auth/signout',
    error: '/admin/auth/error',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        twoFactorToken: { label: '2FA Token', type: 'text' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required')
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
        })

        if (!user || !user.passwordHash) {
          throw new Error('Invalid credentials')
        }

        // Only admins can access admin panel
        if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
          await createAuditLog({
            userId: user.id,
            action: AuditActions.LOGIN_FAILED,
            entity: AuditEntities.USER,
            entityId: user.id,
            ipAddress: (req.headers as Headers).get('x-forwarded-for') || 'unknown',
            userAgent: (req.headers as Headers).get('user-agent') || 'unknown',
            newData: { reason: 'Not authorized for admin panel' },
          })
          throw new Error('Not authorized for admin panel')
        }

        const isValid = await verifyPassword(credentials.password, user.passwordHash)

        if (!isValid) {
          await recordLoginAttempt(user.id, false,
            (req.headers as Headers).get('x-forwarded-for') || 'unknown',
            (req.headers as Headers).get('user-agent') || 'unknown'
          )
          throw new Error('Invalid credentials')
        }

        // 2FA required for admins
        if (user.twoFactorEnabled) {
          const twoFactorToken = credentials.twoFactorToken

          if (!twoFactorToken) {
            throw new Error('2FA_REQUIRED')
          }

          const valid = speakeasy.totp.verify({
            secret: user.twoFactorSecret!,
            encoding: 'base32',
            token: twoFactorToken,
            window: 1,
          })

          if (!valid) {
            throw new Error('Invalid 2FA token')
          }
        } else {
          // Require 2FA setup for admins
          throw new Error('2FA_SETUP_REQUIRED')
        }

        await recordLoginAttempt(user.id, true,
          (req.headers as Headers).get('x-forwarded-for') || 'unknown',
          (req.headers as Headers).get('user-agent') || 'unknown'
        )

        await createAuditLog({
          userId: user.id,
          action: AuditActions.LOGIN,
          entity: AuditEntities.USER,
          entityId: user.id,
          ipAddress: (req.headers as Headers).get('x-forwarded-for') || 'unknown',
          userAgent: (req.headers as Headers).get('user-agent') || 'unknown',
          newData: { context: 'admin_panel' },
        })

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          subscriptionTier: user.subscriptionTier,
          twoFactorEnabled: user.twoFactorEnabled,
        }
      },
    }),
  ],
}


function parseUserAgent(ua: string): string {
  if (ua.includes('Mobile') || ua.includes('Android')) return 'Mobile'
  if (ua.includes('Tablet') || ua.includes('iPad')) return 'Tablet'
  if (ua.includes('TV') || ua.includes('SmartTV')) return 'TV'
  return 'Desktop'
}

function getDeviceType(ua: string): string {
  if (ua.includes('Mobile') || ua.includes('Android')) return 'mobile'
  if (ua.includes('Tablet') || ua.includes('iPad')) return 'tablet'
  if (ua.includes('TV') || ua.includes('SmartTV')) return 'tv'
  return 'desktop'
}

function getBrowser(ua: string): string {
  if (ua.includes('Edg/')) return 'Edge'
  if (ua.includes('Chrome/')) return 'Chrome'
  if (ua.includes('Firefox/')) return 'Firefox'
  if (ua.includes('Safari/')) return 'Safari'
  return 'Unknown'
}

function getOS(ua: string): string {
  if (ua.includes('Windows NT')) return 'Windows'
  if (ua.includes('Mac OS X')) return 'macOS'
  if (ua.includes('Linux')) return 'Linux'
  if (ua.includes('Android')) return 'Android'
  if (ua.includes('iOS') || ua.includes('iPhone') || ua.includes('iPad')) return 'iOS'
  return 'Unknown'
}