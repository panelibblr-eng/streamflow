import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toString()
}

export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatRelativeTime(date: Date | string): string {
  const d = new Date(date)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(d)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length).trim() + '...'
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

export function parseJwt(token: string): Record<string, unknown> | null {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

export function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export function isStrongPassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  if (password.length < 12) errors.push('At least 12 characters')
  if (!/[A-Z]/.test(password)) errors.push('At least one uppercase letter')
  if (!/[a-z]/.test(password)) errors.push('At least one lowercase letter')
  if (!/[0-9]/.test(password)) errors.push('At least one number')
  if (!/[^A-Za-z0-9]/.test(password)) errors.push('At least one special character')
  return { valid: errors.length === 0, errors }
}

export function getAgeRatingColor(rating: string): string {
  const colors: Record<string, string> = {
    'G': 'bg-green-500',
    'PG': 'bg-blue-500',
    'PG-13': 'bg-yellow-500',
    'R': 'bg-orange-500',
    'NC-17': 'bg-red-500',
    'TV-Y': 'bg-green-500',
    'TV-Y7': 'bg-blue-500',
    'TV-G': 'bg-green-500',
    'TV-PG': 'bg-yellow-500',
    'TV-14': 'bg-orange-500',
    'TV-MA': 'bg-red-500',
  }
  return colors[rating] || 'bg-gray-500'
}

export function getVideoQualityLabel(quality: string): string {
  const labels: Record<string, string> = {
    'SD_480p': '480p',
    'HD_720p': '720p HD',
    'FHD_1080p': '1080p Full HD',
    'UHD_4K': '4K Ultra HD',
  }
  return labels[quality] || quality
}

export function validatePasswordStrength(password: string): { score: number; feedback: string[] } {
  const feedback: string[] = []
  let score = 0

  if (password.length >= 12) score++
  else feedback.push('At least 12 characters')

  if (/[A-Z]/.test(password)) score++
  else feedback.push('At least one uppercase letter')

  if (/[a-z]/.test(password)) score++
  else feedback.push('At least one lowercase letter')

  if (/[0-9]/.test(password)) score++
  else feedback.push('At least one number')

  if (/[^A-Za-z0-9]/.test(password)) score++
  else feedback.push('At least one special character')

  return { score, feedback }
}

export function passwordStrength(password: string): { score: number; feedback: string[] } {
  return validatePasswordStrength(password)
}

export function validateInvitationCode(code: string): { valid: boolean; error?: string } {
  if (!code || code.trim() === '') {
    return { valid: false, error: 'Invitation code is required' }
  }
  if (code.length < 5) {
    return { valid: false, error: 'Invalid invitation code format' }
  }
  return { valid: true }
}