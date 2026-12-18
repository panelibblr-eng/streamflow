'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, CheckCircle, AlertCircle, Copy, Shield, Smartphone, Download, Key } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/components/ui/toast'

const verifySchema = z.object({
  code: z.string().length(6, 'Code must be 6 digits'),
})

type VerifyForm = z.infer<typeof verifySchema>

interface QRCodeData {
  qrCodeUrl: string
  secret: string
  backupCodes: string[]
}

export default function TwoFASetupPage() {
  const router = useRouter()
  const [qrCodeData, setQrCodeData] = useState<QRCodeData | null>(null)
  const [showBackupCodes, setShowBackupCodes] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState<'setup' | 'verify' | 'complete'>('setup')
  const [copiedCodes, setCopiedCodes] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<VerifyForm>({
    resolver: zodResolver(verifySchema),
  })

  useEffect(() => {
    generateQRCode()
  }, [])

  const generateQRCode = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/auth/2fa/generate', {
        method: 'POST',
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setQrCodeData(data)
      setStep('verify')
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate 2FA',
        variant: 'destructive',
      })
      router.push('/settings?tab=security')
    } finally {
      setIsLoading(false)
    }
  }

  const onVerify = async (data: VerifyForm) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: data.code }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setStep('complete')
      toast({ title: 'Success!', description: 'Two-factor authentication enabled.', variant: 'success' })
    } catch (error) {
      toast({ title: 'Invalid code', description: error instanceof Error ? error.message : 'Please try again', variant: 'destructive' })
      reset()
    } finally {
      setIsLoading(false)
    }
  }

  const copyBackupCodes = () => {
    if (!qrCodeData) return
    navigator.clipboard.writeText(qrCodeData.backupCodes.join('\n'))
    setCopiedCodes(qrCodeData.backupCodes)
    setTimeout(() => setCopiedCodes([]), 2000)
    toast({ title: 'Copied!', description: 'Backup codes copied to clipboard.', variant: 'success' })
  }

  const downloadBackupCodes = () => {
    if (!qrCodeData) return
    const content = `StreamFlow Backup Codes\nGenerated: ${new Date().toISOString()}\n\n${qrCodeData.backupCodes.join('\n')}\n\nStore these codes securely. Each code can only be used once.`
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'streamflow-backup-codes.txt'
    a.click()
    URL.revokeObjectURL(url)
    toast({ title: 'Downloaded', description: 'Backup codes saved to file.', variant: 'success' })
  }

  const finish = () => {
    router.push('/settings?tab=security')
    router.refresh()
  }

  if (step === 'setup' && isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4 py-12">
        <Card className="w-full max-w-md bg-gray-900/80 border-gray-800">
          <CardContent className="py-12 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-red-500" />
            <p className="mt-4 text-gray-400">Generating your 2FA setup...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4 py-12">
      <Card className="w-full max-w-2xl bg-gray-900/80 border-gray-800">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            {step === 'verify' ? 'Verify Authenticator' : step === 'complete' ? '2FA Enabled' : 'Set Up 2FA'}
          </CardTitle>
          <CardDescription className="text-gray-400">
            {step === 'verify'
              ? 'Scan the QR code with your authenticator app, then enter the 6-digit code'
              : step === 'complete'
              ? 'Two-factor authentication is now active on your account'
              : 'Add an extra layer of security to your account'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {step === 'verify' && qrCodeData && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-300 mb-2">Scan QR Code</p>
                    <div className="inline-block p-4 bg-gray-800 rounded-lg border border-gray-700">
                      <img
                        src={qrCodeData.qrCodeUrl}
                        alt="QR Code for 2FA setup"
                        className="w-48 h-48"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Scan with Google Authenticator, Authy, or similar</p>
                  </div>

                  <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                    <p className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-mono text-gray-400">1</span>
                      Install an authenticator app
                    </p>
                    <p className="text-sm text-gray-400 mb-3">
                      Google Authenticator, Authy, 1Password, or Microsoft Authenticator
                    </p>
                    <p className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-mono text-gray-400">2</span>
                      Scan the QR code
                    </p>
                    <p className="text-sm text-gray-400 mb-3">Open your app and scan the code above</p>
                    <p className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-mono text-gray-400">3</span>
                      Enter the 6-digit code
                    </p>
                    <p className="text-sm text-gray-400">Type the code from your app below to verify</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <form onSubmit={handleSubmit(onVerify)} className="space-y-4">
                    <div className="space-y-2">
                      <label htmlFor="code" className="text-sm font-medium text-gray-300">
                        Authentication Code
                      </label>
                      <Input
                        id="code"
                        type="text"
                        placeholder="000000"
                        maxLength={6}
                        autoComplete="one-time-code"
                        {...register('code')}
                        className="text-center text-3xl tracking-widest font-mono"
                        disabled={isLoading}
                        error={errors.code?.message}
                      />
                    </div>

                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        'Verify & Enable 2FA'
                      )}
                    </Button>
                  </form>

                  <div className="p-4 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
                    <p className="text-sm text-yellow-300 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <strong>Important:</strong> Save your backup codes below. They are the only way to recover access if you lose your authenticator device.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-800">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Key className="w-5 h-5 text-gray-400" />
                  Backup Codes
                </h3>
                <p className="text-sm text-gray-400 mb-4">
                  Each code can only be used once. Store them securely (password manager, printed copy, or encrypted file).
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
                  {qrCodeData.backupCodes.map((code, index) => (
                    <div
                      key={index}
                      className={`p-3 text-center font-mono text-sm bg-gray-800 rounded-lg border ${
                        copiedCodes.includes(code) ? 'border-green-500 bg-green-900/30' : 'border-gray-700'
                      }`}
                    >
                      <div className="text-gray-500 text-xs mb-1">#{index + 1}</div>
                      <div className="text-white tracking-wider">{code}</div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={copyBackupCodes} className="flex-1">
                    <Copy className="mr-2 w-4 h-4" />
                    Copy All
                  </Button>
                  <Button variant="outline" onClick={downloadBackupCodes} className="flex-1">
                    <Download className="mr-2 w-4 h-4" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          )}

          {step === 'complete' && (
            <div className="space-y-6 text-center">
              <div className="w-20 h-20 mx-auto bg-green-900/30 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Two-Factor Authentication Enabled</h3>
                <p className="text-gray-400">
                  Your account is now protected with 2FA. You&apos;ll need to enter a code from your authenticator app each time you sign in.
                </p>
              </div>

              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700 text-left">
                <h4 className="font-medium text-white mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-gray-400" />
                  What changes:
                </h4>
                <ul className="text-sm text-gray-300 space-y-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                    Sign-in requires authenticator code
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                    Backup codes available for recovery
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                    Trusted devices can skip 2FA for 30 days
                  </li>
                </ul>
              </div>

              <Button onClick={finish} size="lg" className="w-full">
                Continue to Settings
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}