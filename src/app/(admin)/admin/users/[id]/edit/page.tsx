'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Save, Loader2, ArrowLeft, Shield, Mail, Lock, User, Key, Trash2, CheckCircle, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

interface User {
  id: string
  email: string
  name: string | null
  image: string | null
  role: string
  subscriptionTier: string
  isBanned: boolean
  banReason: string | null
  emailVerified: string | null
  twoFactorEnabled: boolean
  createdAt: string
  updatedAt: string
  _count: {
    devices: number
    watchHistory: number
    favorites: number
    invitationsSent: number
  }
  devices: {
    id: string
    deviceName: string | null
    deviceType: string | null
    browser: string | null
    os: string | null
    ipAddress: string | null
    location: string | null
    isTrusted: boolean
    lastUsedAt: string | null
    createdAt: string
  }[]
  watchHistory: {
    id: string
    progress: number
    completed: boolean
    video: { id: string; title: string; slug: string }
  }[]
  invitationsSent: {
    id: string
    email: string
    status: string
    createdAt: string
  }[]
}

export default function EditUser() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'USER',
    subscriptionTier: 'FREE',
    isBanned: false,
    banReason: '',
    twoFactorEnabled: false,
  })

  const [passwordData, setPasswordData] = useState({
    password: '',
    confirmPassword: '',
  })

  useEffect(() => {
    fetch(`/api/admin/users/${id}`)
      .then(res => res.json())
      .then(data => {
        setUser(data)
        if (data) {
          setFormData({
            name: data.name || '',
            email: data.email,
            role: data.role,
            subscriptionTier: data.subscriptionTier,
            isBanned: data.isBanned,
            banReason: data.banReason || '',
            twoFactorEnabled: data.twoFactorEnabled,
          })
        }
        setLoading(false)
      })
      .catch(() => {
        toast.error('Failed to load user')
        setLoading(false)
      })
  }, [id])

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to update user')
      }

      toast.success('User updated successfully')
      setUser(prev => prev ? { ...prev, ...formData } : null)
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (passwordData.password !== passwordData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (passwordData.password.length < 12) {
      toast.error('Password must be at least 12 characters')
      return
    }

    setChangingPassword(true)

    try {
      const res = await fetch(`/api/admin/users/${id}/password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordData.password }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to change password')
      }

      toast.success('Password changed successfully')
      setPasswordData({ password: '', confirmPassword: '' })
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setChangingPassword(false)
    }
  }

  const handleBan = async (ban: boolean) => {
    const reason = ban ? prompt('Enter ban reason (optional):') : ''

    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isBanned: ban, banReason: ban ? reason : null }),
      })

      if (!res.ok) throw new Error('Failed to update ban status')

      toast.success(ban ? 'User banned' : 'User unbanned')
      setFormData(prev => ({ ...prev, isBanned: ban, banReason: reason || '' }))
      setUser(prev => prev ? { ...prev, isBanned: ban, banReason: reason } : null)
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return

    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Failed to delete user')

      toast.success('User deleted successfully')
      router.push('/admin/users')
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl text-white">User not found</h2>
        <Button variant="outline" onClick={() => router.push('/admin/users')} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Users
        </Button>
      </div>
    )
  }

  const roleBadgeColors: Record<string, 'default' | 'success' | 'destructive' | 'secondary' | 'outline' | 'info' | 'warning'> = {
    SUPER_ADMIN: 'destructive',
    ADMIN: 'success',
    USER: 'outline',
  }

  const tierBadgeColors: Record<string, 'default' | 'success' | 'destructive' | 'secondary' | 'outline' | 'info' | 'warning'> = {
    PREMIUM: 'success',
    STANDARD: 'default',
    FREE: 'outline',
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-white">Edit User</h1>
            <p className="text-gray-400">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={roleBadgeColors[user.role] || 'outline'}>
            <Shield className="w-3 h-3 mr-1" />
            {user.role}
          </Badge>
          <Badge variant={tierBadgeColors[user.subscriptionTier] || 'outline'}>
            {user.subscriptionTier}
          </Badge>
          {user.isBanned && (
            <Badge variant="destructive">
              <XCircle className="w-3 h-3 mr-1" />
              Banned
            </Badge>
          )}
          {user.twoFactorEnabled && (
            <Badge variant="success">
              <CheckCircle className="w-3 h-3 mr-1" />
              2FA Enabled
            </Badge>
          )}
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid grid-cols-4 gap-1 bg-gray-900 p-1 rounded-lg">
          <TabsTrigger value="profile" className="px-3 py-2 text-sm flex items-center gap-1">
            <User className="w-4 h-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="security" className="px-3 py-2 text-sm flex items-center gap-1">
            <Lock className="w-4 h-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="activity" className="px-3 py-2 text-sm flex items-center gap-1">
            <Key className="w-4 h-4" />
            Activity
          </TabsTrigger>
          <TabsTrigger value="devices" className="px-3 py-2 text-sm flex items-center gap-1">
            <Mail className="w-4 h-4" />
            Invitations
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6 mt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      disabled
                    />
                  </div>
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

                <div className="flex items-center gap-4 border-t border-gray-800 pt-4">
                  <div className="flex items-center gap-3 flex-1">
                    <Switch
                      checked={formData.isBanned}
                      onCheckedChange={(checked) => handleChange('isBanned', checked)}
                    />
                    <Label htmlFor="isBanned" className="text-white">Banned</Label>
                  </div>
                </div>

                {formData.isBanned && (
                  <div className="space-y-2">
                    <Label htmlFor="banReason">Ban Reason</Label>
                    <Input
                      id="banReason"
                      value={formData.banReason}
                      onChange={(e) => handleChange('banReason', e.target.value)}
                      placeholder="Reason for ban..."
                    />
                  </div>
                )}

                <div className="text-sm text-gray-400 pt-4 border-t border-gray-800">
                  <p>Created: {new Date(user.createdAt).toLocaleDateString()}</p>
                  <p>Last Updated: {new Date(user.updatedAt).toLocaleDateString()}</p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Save Changes
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Two-Factor Authentication</CardTitle>
              <CardDescription>Manage 2FA settings for this user</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'w-3 h-3 rounded-full',
                    user.twoFactorEnabled ? 'bg-green-500' : 'bg-gray-600'
                  )} />
                  <div>
                    <p className="font-medium text-white">Two-Factor Authentication</p>
                    <p className="text-sm text-gray-400">
                      {user.twoFactorEnabled ? 'Enabled - User has 2FA set up' : 'Disabled - User has not set up 2FA'}
                    </p>
                  </div>
                </div>
                <Button
                  variant={user.twoFactorEnabled ? 'destructive' : 'outline'}
                  onClick={() => handleChange('twoFactorEnabled', !formData.twoFactorEnabled)}
                  disabled={saving}
                >
                  {user.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Change Password</CardTitle>
              <CardDescription>Set a new password for this user</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">New Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={passwordData.password}
                    onChange={(e) => handlePasswordChange('password', e.target.value)}
                    placeholder="Enter new password (min 12 chars)"
                    autoComplete="new-password"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                  />
                </div>

                <Button type="submit" disabled={changingPassword}>
                  {changingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Lock className="w-4 h-4 mr-2" />}
                  Change Password
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-red-500/30">
            <CardHeader>
              <CardTitle className="text-lg text-red-400 flex items-center gap-2">
                <Trash2 className="w-5 h-5" />
                Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-400">Deleting this user will permanently remove all their data including watch history, favorites, and devices.</p>
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete User Permanently
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Watch History</CardTitle>
              <CardDescription>Recent viewing activity</CardDescription>
            </CardHeader>
            <CardContent>
              {user.watchHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-400">No watch history</div>
              ) : (
                <div className="space-y-3">
                  {user.watchHistory.slice(0, 20).map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-9 bg-gray-700 rounded" />
                        <div>
                          <p className="font-medium text-white">{item.video.title}</p>
                          <p className="text-sm text-gray-400">
                            {item.completed ? 'Completed' : `${Math.round(item.progress)}% watched`}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Favorites</CardTitle>
              <CardDescription>{user._count.favorites} videos in favorites</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400 text-center py-8">Favorites list would appear here</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Invitations Tab */}
        <TabsContent value="devices" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Sent Invitations</CardTitle>
              <CardDescription>{user._count.invitationsSent} invitations sent</CardDescription>
            </CardHeader>
            <CardContent>
              {user.invitationsSent.length === 0 ? (
                <div className="text-center py-8 text-gray-400">No invitations sent</div>
              ) : (
                <div className="space-y-3">
                  {user.invitationsSent.map(inv => (
                    <div key={inv.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-medium text-white">{inv.email}</p>
                          <p className="text-sm text-gray-400">{new Date(inv.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <Badge variant={
                        inv.status === 'ACCEPTED' ? 'success' :
                        inv.status === 'PENDING' ? 'default' : 'destructive'
                      }>
                        {inv.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}