'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle, Mail, Lock, User, Key } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/components/ui/toast'
import { passwordStrength, validateInvitationCode } from '@/lib/utils'

const signupSchema = z.object({
  invitationCode: z.string().min(1, 'Invitation code is required'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(12, 'Password must be at least 12 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  terms: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms' }) }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type SignupForm = z.infer<typeof signupSchema>

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">Loading...</div>}>
      <SignUpFormContent />
    </Suspense>
  )
}

function SignUpFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const inviteCode = searchParams.get('code') || ''
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [passwordStrengthScore, setPasswordStrengthScore] = useState(0)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setValue,
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      invitationCode: inviteCode,
    },
  })

  const password = watch('password', '')
  const invitationCode = watch('invitationCode', '')

  const onSubmit = async (data: SignupForm) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationCode: data.invitationCode,
          email: data.email,
          password: data.password,
          name: data.name,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        toast({ title: 'Registration failed', description: result.error || 'Something went wrong', variant: 'destructive' })
        return
      }

      toast({ title: 'Account created!', description: 'You can now sign in with your credentials.', variant: 'success' })
      router.push('/signin?registered=true')
    } catch {
      toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  const invitationValidation = validateInvitationCode(inviteCode)

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4 py-12">
      <Card className="w-full max-w-md bg-gray-900/80 border-gray-800 backdrop-blur-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-gradient-to-br from-red-600 to-red-800 rounded-xl flex items-center justify-center">
            <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <CardTitle className="text-2xl font-bold text-white">Create your account</CardTitle>
          <CardDescription className="text-gray-400">
            StreamFlow is invite-only. Enter your invitation code to continue.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="invitationCode" className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-500" />
                Invitation Code
              </label>
              <div className="relative">
                <Input
                  id="invitationCode"
                  type="text"
                  placeholder="STREAM-XXXX-XXXX"
                  autoComplete="off"
                  {...register('invitationCode')}
                  disabled={isLoading}
                  error={errors.invitationCode?.message}
                  className={invitationCode && !invitationValidation.valid ? 'border-red-500' : ''}
                />
                {invitationCode && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {invitationValidation.valid ? (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    )}
                  </div>
                )}
              </div>
              {invitationCode && !invitationValidation.valid && (
                <p className="text-sm text-red-400">{invitationValidation.error}</p>
              )}
              <p className="text-xs text-gray-500">
                Don&apos;t have a code?{' '}
                <Link href="/request-invite" className="text-red-500 hover:text-red-400">
                  Request an invitation
                </Link>
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <User className="w-4 h-4 text-gray-500" />
                Full Name
              </label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                autoComplete="name"
                {...register('name')}
                disabled={isLoading}
                error={errors.name?.message}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-500" />
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...register('email')}
                disabled={isLoading}
                error={errors.email?.message}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Lock className="w-4 h-4 text-gray-500" />
                Password
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  autoComplete="new-password"
                  {...register('password')}
                  disabled={isLoading}
                  error={errors.password?.message}
                  className="pr-10"
                  onChange={(e) => {
                    setPasswordStrengthScore(passwordStrength(e.target.value).score)
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {password && (
                <div className="space-y-1">
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${(passwordStrengthScore / 4) * 100}%`,
                        backgroundColor:
                          passwordStrengthScore <= 1
                            ? '#ef4444'
                            : passwordStrengthScore === 2
                            ? '#f59e0b'
                            : passwordStrengthScore === 3
                            ? '#3b82f6'
                            : '#22c55e',
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-400">
                    Strength: {['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'][passwordStrengthScore]}
                  </p>
                  <ul className="text-xs text-gray-500 space-y-0.5">
                    <li className={password.length >= 12 ? 'text-green-400' : ''}>✓ At least 12 characters</li>
                    <li className={/[A-Z]/.test(password) ? 'text-green-400' : ''}>✓ One uppercase letter</li>
                    <li className={/[a-z]/.test(password) ? 'text-green-400' : ''}>✓ One lowercase letter</li>
                    <li className={/[0-9]/.test(password) ? 'text-green-400' : ''}>✓ One number</li>
                    <li className={/[^A-Za-z0-9]/.test(password) ? 'text-green-400' : ''}>✓ One special character</li>
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Key className="w-4 h-4 text-gray-500" />
                Confirm Password
              </label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  autoComplete="new-password"
                  {...register('confirmPassword')}
                  disabled={isLoading}
                  error={errors.confirmPassword?.message}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('terms')}
                  className="mt-1 w-4 h-4 rounded border-gray-700 bg-gray-800 text-red-600 focus:ring-red-500"
                />
                <div className="text-sm text-gray-300">
                  I agree to the{' '}
                  <Link href="/terms" className="text-red-500 hover:text-red-400">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" className="text-red-500 hover:text-red-400">
                    Privacy Policy
                  </Link>
                </div>
              </label>
              {errors.terms && <p className="text-sm text-red-400">{errors.terms.message}</p>}
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <p className="text-center text-sm text-gray-400">
            Already have an account?{' '}
            <Link href="/signin" className="text-red-500 hover:text-red-400 font-medium">
              Sign in
            </Link>
          </p>
          <div className="text-center text-xs text-gray-500">
            <Link href="/privacy" className="hover:text-gray-300 mr-4">Privacy</Link>
            <Link href="/terms" className="hover:text-gray-300">Terms</Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}