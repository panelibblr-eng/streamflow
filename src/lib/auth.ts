import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import speakeasy from 'speakeasy'
import QRCode from 'qrcode'
import { encrypt, decrypt, generateSecureToken } from './crypto'
import { prisma } from './prisma'

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || 'fallback-secret-change-in-production'
)

const JWT_ISSUER = 'streamflow-project'
const JWT_AUDIENCE = 'streamflow-users'

export interface TokenPayload {
  sub: string
  email: string
  role: string
  sessionId: string
  deviceId?: string
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function createAccessToken(payload: TokenPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime('15m')
    .sign(JWT_SECRET)
}

export async function createRefreshToken(payload: TokenPayload): Promise<string> {
  return new SignJWT({ ...payload, type: 'refresh' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime('30d')
    .sign(JWT_SECRET)
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    })
    return payload as unknown as TokenPayload
  } catch {
    return null
  }
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    })
    if (payload.type !== 'refresh') return null
    return payload as unknown as TokenPayload
  } catch {
    return null
  }
}

export function generateTwoFactorSecret(email: string): { secret: string; otpauthUrl: string } {
  const secret = speakeasy.generateSecret({
    name: `StreamFlow (${email})`,
    issuer: 'StreamFlow',
    length: 20,
  })

  return {
    secret: secret.base32!,
    otpauthUrl: secret.otpauth_url!,
  }
}

export async function generateTwoFactorQRCode(otpauthUrl: string): Promise<string> {
  return QRCode.toDataURL(otpauthUrl)
}

export function verifyTwoFactorToken(secret: string, token: string): boolean {
  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token,
    window: 1,
  })
}

export function generateBackupCodes(count = 10): string[] {
  return Array.from({ length: count }, () => generateSecureToken(8).toUpperCase())
}

export async function hashBackupCodes(codes: string[]): Promise<string[]> {
  return Promise.all(codes.map(code => hashPassword(code)))
}

export function verifyBackupCode(code: string, hashedCodes: string[]): { valid: boolean; remainingCodes: string[] } {
  for (let i = 0; i < hashedCodes.length; i++) {
    if (bcrypt.compareSync(code, hashedCodes[i])) {
      const remaining = [...hashedCodes]
      remaining.splice(i, 1)
      return { valid: true, remainingCodes: remaining }
    }
  }
  return { valid: false, remainingCodes: hashedCodes }
}

export async function createSession(
  userId: string,
  ipAddress: string,
  userAgent: string,
  deviceId?: string
) {
  const sessionToken = generateSecureToken(48)
  const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days

  await prisma.session.create({
    data: {
      sessionToken,
      userId,
      expires,
      ipAddress,
      userAgent,
    },
  })

  return { sessionToken, expires }
}

export async function revokeSession(sessionToken: string) {
  await prisma.session.deleteMany({
    where: { sessionToken },
  })
}

export async function revokeAllUserSessions(userId: string, exceptToken?: string) {
  await prisma.session.deleteMany({
    where: {
      userId,
      ...(exceptToken ? { NOT: { sessionToken: exceptToken } } : {}),
    },
  })
}

export async function recordLoginAttempt(
  userId: string,
  success: boolean,
  ipAddress: string,
  userAgent: string
) {
  if (success) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        lastLoginAt: new Date(),
        lastLoginIp: ipAddress,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    })
  } else {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) return

    const attempts = user.failedLoginAttempts + 1
    const lockUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null // 15 min lock

    await prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginAttempts: attempts,
        lockedUntil: lockUntil,
      },
    })
  }
}

export function isAccountLocked(user: { lockedUntil: Date | null; failedLoginAttempts: number }): boolean {
  if (!user.lockedUntil) return false
  return new Date() < user.lockedUntil
}

export async function createInvitation(
  email: string,
  invitedBy: string,
  role: 'USER' | 'ADMIN' = 'USER'
) {
  const code = generateSecureToken(16).toUpperCase()
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

  return prisma.invitation.create({
    data: {
      code,
      email,
      role,
      invitedBy,
      expiresAt,
    },
  })
}

export async function validateInvitation(code: string) {
  const invitation = await prisma.invitation.findUnique({
    where: { code },
    include: { inviter: true },
  })

  if (!invitation) return { valid: false, reason: 'Invalid invitation code' }
  if (invitation.usedAt) return { valid: false, reason: 'Invitation already used' }
  if (new Date() > invitation.expiresAt) return { valid: false, reason: 'Invitation expired' }

  return { valid: true, invitation }
}

export async function useInvitation(code: string, userId: string) {
  return prisma.invitation.update({
    where: { code },
    data: {
      usedBy: userId,
      usedAt: new Date(),
    },
  })
}

export async function sendInvitationEmail(invitation: { code: string; email: string; role: string; expiresAt: Date }) {
  // TODO: Implement actual email sending with Resend/SendGrid
  // For now, log the invitation for development
  console.log(`[DEV] Invitation email would be sent to ${invitation.email}`)
  console.log(`[DEV] Invitation code: ${invitation.code}`)
  console.log(`[DEV] Role: ${invitation.role}`)
  console.log(`[DEV] Expires: ${invitation.expiresAt.toISOString()}`)
  // In production, use: await resend.emails.send({ from: 'invites@streamflow.com', to: invitation.email, ... })
}