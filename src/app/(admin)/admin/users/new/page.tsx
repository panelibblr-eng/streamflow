'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Save, Loader2, ArrowLeft, Shield, User, Key, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/components/ui/toast'
import { validatePasswordStrength } from '@/lib/utils'

export default function NewUser() {
  const router = useRouter()

  const [saving, setSaving] = useState(false)
  const [sendingInvite, setSendingInvite] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'USER',
    subscriptionTier: 'FREE',
    password: '',
    confirmPassword: '',
    sendInvitation: false,
  })

  const [passwordStrength, setPasswordStrength] = useState<{
    score: number
    feedback: string[]
  } | null>(null)

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))

    if (field === 'password') {
      setPasswordStrength(validatePasswordStrength(value))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.email || !formData.password) {
      toast.error('Email and password are required')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (formData.password.length < 12) {
      toast.error('Password must be at least 12 characters')
      return
    }

    if (passwordStrength && passwordStrength.score < 3) {
      toast.error('Password is too weak. Please choose a stronger password.')
      return
    }

    setSaving(true)

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          name: formData.name || null,
          role: formData.role,
          subscriptionTier: formData.subscriptionTier,
          password: formData.password,
          sendInvitation: formData.sendInvitation,
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to create user')
      }

      const data = await res.json()
      toast.success(formData.sendInvitation ? 'Invitation sent successfully' : 'User created successfully')
      router.push('/admin/users')
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleInviteOnly = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.email) {
      toast.error('Email is required for invitation')
      return
    }

    setSendingInvite(true)

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          name: formData.name || null,
          role: formData.role,
          subscriptionTier: formData.subscriptionTier,
          sendInvitation: true,
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to send invitation')
      }

      toast.success('Invitation sent successfully')
      router.push('/admin/users')
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setSendingInvite(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-white">Add New User</h1>
            <p className="text-gray-400">Create a new user account or send an invitation</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="create" className="w-full">
        <TabsList className="grid grid-cols-2 gap-1 bg-gray-900 p-1 rounded-lg">
          <TabsTrigger value="create" className="px-3 py-2 text-sm flex items-center gap-1 justify-center">
            <User className="w-4 h-4" />
            Create User
          </TabsTrigger>
          <TabsTrigger value="invite" className="px-3 py-2 text-sm flex items-center gap-1 justify-center">
            <Key className="w-4 h-4" />
            Send Invitation
          </TabsTrigger>
        </TabsList>

        {/* Create User Tab */}
        <TabsContent value="create" className="space-y-6 mt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Account Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="John Doe"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-1">
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="user@example.com"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="role" className="flex items-center gap-1">
                      Role <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.role} onValueChange={(v) => handleChange('role', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USER"><User className="w-4 h-4 mr-2" /> User</SelectItem>
                        <SelectItem value="ADMIN"><Shield className="w-4 h-4 mr-2" /> Admin</SelectItem>
                        <SelectItem value="SUPER_ADMIN"><Shield className="w-4 h-4 mr-2 text-red-500" /> Super Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subscriptionTier" className="flex items-center gap-1">
                      Subscription <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.subscriptionTier} onValueChange={(v) => handleChange('subscriptionTier', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select tier" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FREE">Free</SelectItem>
                        <SelectItem value="STANDARD">Standard</SelectItem>
                        <SelectItem value="PREMIUM">Premium</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Password</CardTitle>
                <CardDescription>Must be at least 12 characters with upper, lower, number, and special character</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="password">Password <span className="text-red-500">*</span></Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    placeholder="Enter password"
                    autoComplete="new-password"
                    required
                  />
                  {passwordStrength && (
                    <div className="space-y-1">
                      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${(passwordStrength.score / 4) * 100}%`,
                            backgroundColor:
                              passwordStrength.score <= 1 ? 'red' :
                              passwordStrength.score === 2 ? 'orange' :
                              passwordStrength.score === 3 ? 'yellow' : 'green',
                          }}
                        />
                      </div>
                      <p className="text-xs text-gray-400">
                        {['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'][passwordStrength.score]}
                      </p>
                      {passwordStrength.feedback.length > 0 && (
                        <ul className="text-xs text-gray-500 space-y-0.5">
                          {passwordStrength.feedback.map((f, i) => (
                            <li key={i}>• {f}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password <span className="text-red-500">*</span></Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                    placeholder="Confirm password"
                    autoComplete="new-password"
                    required
                  />
                  {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                    <p className="text-xs text-red-400">Passwords do not match</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-yellow-500/30">
              <CardHeader>
                <CardTitle className="text-lg text-yellow-400 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Important
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-gray-300">
                <p>• The user will be able to log in immediately with these credentials</p>
                <p>• If creating an admin, 2FA will be required on first login</p>
                <p>• Consider sending an invitation instead for better security</p>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => router.push('/admin/users')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Create User
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* Send Invitation Tab */}
        <TabsContent value="invite" className="space-y-6 mt-6">
          <form onSubmit={handleInviteOnly} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Send Invitation</CardTitle>
                <CardDescription>Invite a new user to join the platform. They will receive an email with a secure link to set up their account.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="invite-email" className="flex items-center gap-1">
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="invite-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="user@example.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="invite-name">Name</Label>
                  <Input
                    id="invite-name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="John Doe"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="invite-role" className="flex items-center gap-1">
                      Role <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.role} onValueChange={(v) => handleChange('role', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USER"><User className="w-4 h-4 mr-2" /> User</SelectItem>
                        <SelectItem value="ADMIN"><Shield className="w-4 h-4 mr-2" /> Admin</SelectItem>
                        <SelectItem value="SUPER_ADMIN"><Shield className="w-4 h-4 mr-2 text-red-500" /> Super Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="invite-tier" className="flex items-center gap-1">
                      Subscription <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.subscriptionTier} onValueChange={(v) => handleChange('subscriptionTier', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select tier" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FREE">Free</SelectItem>
                        <SelectItem value="STANDARD">Standard</SelectItem>
                        <SelectItem value="PREMIUM">Premium</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-green-500/30">
              <CardHeader>
                <CardTitle className="text-lg text-green-400 flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  How it Works
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-gray-300">
                <p>• An invitation email will be sent with a unique, time-limited link</p>
                <p>• The user sets their own password during signup</p>
                <p>• 2FA setup is optional for users, required for admins</p>
                <p>• Invitations expire after 7 days</p>
                <p>• You can track invitation status in the user management page</p>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => router.push('/admin/users')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button type="submit" disabled={sendingInvite}>
                {sendingInvite ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Key className="w-4 h-4 mr-2" />}
                Send Invitation
              </Button>
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  )
}