import { createCipheriv, createDecipheriv, createHash, randomBytes, scrypt } from 'crypto'
import { promisify } from 'util'

const scryptAsync = promisify(scrypt)
const ALGORITHM = 'aes-256-gcm'
const IV_LENGTH = 16
const SALT_LENGTH = 32
const TAG_LENGTH = 16
const KEY_LENGTH = 32

let masterKey: Buffer | null = null

function getMasterKey(): Buffer {
  if (masterKey) return masterKey

  const key = process.env.ENCRYPTION_KEY
  if (!key) {
    throw new Error('ENCRYPTION_KEY environment variable is required')
  }

  try {
    masterKey = Buffer.from(key, 'base64')
    if (masterKey.length !== KEY_LENGTH) {
      throw new Error('ENCRYPTION_KEY must be 32 bytes (base64 encoded)')
    }
  } catch {
    throw new Error('ENCRYPTION_KEY must be valid base64')
  }

  return masterKey
}

export async function encrypt(plaintext: string): Promise<string> {
  const key = getMasterKey()
  const iv = randomBytes(IV_LENGTH)
  const salt = randomBytes(SALT_LENGTH)

  const derivedKey = await scryptAsync(key, salt, KEY_LENGTH) as Buffer
  const cipher = createCipheriv(ALGORITHM, derivedKey, iv)

  const ciphertext = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ])

  const authTag = cipher.getAuthTag()

  return Buffer.concat([salt, iv, authTag, ciphertext]).toString('base64')
}

export async function decrypt(ciphertextB64: string): Promise<string> {
  const key = getMasterKey()
  const data = Buffer.from(ciphertextB64, 'base64')

  if (data.length < SALT_LENGTH + IV_LENGTH + TAG_LENGTH) {
    throw new Error('Invalid ciphertext')
  }

  const salt = data.subarray(0, SALT_LENGTH)
  const iv = data.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH)
  const authTag = data.subarray(SALT_LENGTH + IV_LENGTH, SALT_LENGTH + IV_LENGTH + TAG_LENGTH)
  const ciphertext = data.subarray(SALT_LENGTH + IV_LENGTH + TAG_LENGTH)

  const derivedKey = await scryptAsync(key, salt, KEY_LENGTH) as Buffer
  const decipher = createDecipheriv(ALGORITHM, derivedKey, iv)
  decipher.setAuthTag(authTag)

  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ])

  return plaintext.toString('utf8')
}

export function generateSecureToken(length = 32): string {
  return randomBytes(length).toString('base64url')
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

