'use client'

import { useEffect, useState } from 'react'
import { Save, Loader2, Eye, EyeOff, Key, Bell, Globe, Shield, Database, Mail, CreditCard, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Toast, toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

interface Settings {
  general: {
    siteName: string
    siteDescription: string
    siteUrl: string
    contactEmail: string
    maintenanceMode: boolean
    allowRegistration: boolean
    requireEmailVerification: boolean
    defaultUserRole: string
  }
  video: {
    maxUploadSize: number
    allowedFormats: string[]
    autoPublish: boolean
    generateThumbnails: boolean
    enableDRM: boolean
    defaultQuality: string
  }
  security: {
    sessionTimeout: number
    maxLoginAttempts: number
    lockoutDuration: number
    require2FAForAdmins: boolean
    passwordMinLength: number
    passwordRequireSpecial: boolean
    corsOrigins: string[]
  }
  email: {
    provider: string
    fromEmail: string
    fromName: string
    smtpHost: string
    smtpPort: number
    smtpUser: string
    smtpPass: string
    verifyConnection: boolean
  }
  payments: {
    stripeEnabled: boolean
    stripePublishableKey: string
    stripeSecretKey: string
    stripeWebhookSecret: string
    currency: string
    trialDays: number
  }
  storage: {
    provider: string
    s3Bucket: string
    s3Region: string
    s3AccessKey: string
    s3SecretKey: string
    s3Endpoint: string
    cdnUrl: string
  }
  integrations: {
    muxEnabled: boolean
    muxTokenId: string
    muxTokenSecret: string
    muxWebhookSecret: string
    sentryDsn: string
    analyticsId: string
  }
}

const defaultSettings: Settings = {
  general: {
    siteName: 'StreamFlow',
    siteDescription: 'Your premium streaming platform',
    siteUrl: 'https://streamflow.example.com',
    contactEmail: 'admin@streamflow.example.com',
    maintenanceMode: false,
    allowRegistration: false,
    requireEmailVerification: true,
    defaultUserRole: 'USER',
  },
  video: {
    maxUploadSize: 10,
    allowedFormats: ['mp4', 'mov', 'mkv', 'webm'],
    autoPublish: false,
    generateThumbnails: true,
    enableDRM: false,
    defaultQuality: '1080p',
  },
  security: {
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    lockoutDuration: 15,
    require2FAForAdmins: true,
    passwordMinLength: 12,
    passwordRequireSpecial: true,
    corsOrigins: ['https://streamflow.example.com'],
  },
  email: {
    provider: 'smtp',
    fromEmail: 'noreply@streamflow.example.com',
    fromName: 'StreamFlow',
    smtpHost: 'smtp.example.com',
    smtpPort: 587,
    smtpUser: '',
    smtpPass: '',
    verifyConnection: false,
  },
  payments: {
    stripeEnabled: false,
    stripePublishableKey: '',
    stripeSecretKey: '',
    stripeWebhookSecret: '',
    currency: 'USD',
    trialDays: 14,
  },
  storage: {
    provider: 'local',
    s3Bucket: '',
    s3Region: 'us-east-1',
    s3AccessKey: '',
    s3SecretKey: '',
    s3Endpoint: '',
    cdnUrl: '',
  },
  integrations: {
    muxEnabled: false,
    muxTokenId: '',
    muxTokenSecret: '',
    muxWebhookSecret: '',
    sentryDsn: '',
    analyticsId: '',
  },
}

const tabs = [
  { id: 'general', label: 'General', icon: Globe },
  { id: 'video', label: 'Video', icon: Eye },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'storage', label: 'Storage', icon: Database },
  { id: 'integrations', label: 'Integrations', icon: RefreshCw },
]

export default function AdminSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({})

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch settings')
        return res.json()
      })
      .then(data => {
        setSettings(prev => ({ ...prev, ...data }))
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
        toast.error('Failed to load settings')
      })
  }, [])

  const handleChange = (section: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: { ...prev[section as keyof Settings], [field]: value },
    }))
  }

  const handleSave = async (section: string) => {
    setSaving(section)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, settings: settings[section as keyof Settings] }),
      })
      if (!res.ok) throw new Error('Failed to save settings')
      toast.success(`${section.charAt(0).toUpperCase() + section.slice(1)} settings saved`)
    } catch (err) {
      console.error(err)
      toast.error('Failed to save settings')
    } finally {
      setSaving(null)
    }
  }

  const SecretInput = ({ value, onChange, key }: { value: string; onChange: (v: string) => void; key: string }) => {
    const show = showSecrets[key] || false
    return (
      <div className="relative">
        <Input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pr-10"
        />
        <Button
          variant="ghost"
          size="sm"
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
          onClick={() => setShowSecrets(prev => ({ ...prev, [key]: !prev[key] }))}
          type="button"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </Button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="text-gray-400 mt-1">Configure platform settings and integrations</p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid grid-cols-4 sm:grid-cols-7 gap-1 bg-gray-900 p-1 rounded-lg">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="flex items-center gap-2 px-3 py-2 text-sm">
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* General */}
        <TabsContent value="general" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">General Settings</CardTitle>
              <CardDescription>Basic platform configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="siteName">Site Name</Label>
                  <Input
                    id="siteName"
                    value={settings.general.siteName}
                    onChange={(e) => handleChange('general', 'siteName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="siteUrl">Site URL</Label>
                  <Input
                    id="siteUrl"
                    type="url"
                    value={settings.general.siteUrl}
                    onChange={(e) => handleChange('general', 'siteUrl', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={settings.general.contactEmail}
                    onChange={(e) => handleChange('general', 'contactEmail', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="defaultUserRole">Default User Role</Label>
                  <select
                    id="defaultUserRole"
                    value={settings.general.defaultUserRole}
                    onChange={(e) => handleChange('general', 'defaultUserRole', e.target.value)}
                    className="w-full bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
                  >
                    <option value="USER">User</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteDescription">Site Description</Label>
                <textarea
                  id="siteDescription"
                  value={settings.general.siteDescription}
                  onChange={(e) => handleChange('general', 'siteDescription', e.target.value)}
                  className="w-full bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 min-h-[100px]"
                />
              </div>
              <div className="flex items-center justify-between border-t border-gray-800 pt-6">
                <div className="flex items-center gap-3">
                  <Switch
                    id="maintenanceMode"
                    checked={settings.general.maintenanceMode}
                    onCheckedChange={(checked) => handleChange('general', 'maintenanceMode', checked)}
                  />
                  <Label htmlFor="maintenanceMode" className="text-white">
                    Maintenance Mode
                  </Label>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    id="allowRegistration"
                    checked={settings.general.allowRegistration}
                    onCheckedChange={(checked) => handleChange('general', 'allowRegistration', checked)}
                  />
                  <Label htmlFor="allowRegistration" className="text-white">
                    Allow Registration (Invite Only)
                  </Label>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    id="requireEmailVerification"
                    checked={settings.general.requireEmailVerification}
                    onCheckedChange={(checked) => handleChange('general', 'requireEmailVerification', checked)}
                  />
                  <Label htmlFor="requireEmailVerification" className="text-white">
                    Require Email Verification
                  </Label>
                </div>
              </div>
              <Button onClick={() => handleSave('general')} disabled={saving === 'general'}>
                {saving === 'general' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Save General Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Video */}
        <TabsContent value="video" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Video Settings</CardTitle>
              <CardDescription>Configure video upload, processing, and playback</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="maxUploadSize">Max Upload Size (GB)</Label>
                  <Input
                    id="maxUploadSize"
                    type="number"
                    min="1"
                    max="100"
                    value={settings.video.maxUploadSize}
                    onChange={(e) => handleChange('video', 'maxUploadSize', parseInt(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="defaultQuality">Default Quality</Label>
                  <select
                    id="defaultQuality"
                    value={settings.video.defaultQuality}
                    onChange={(e) => handleChange('video', 'defaultQuality', e.target.value)}
                    className="w-full bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
                  >
                    <option value="480p">480p</option>
                    <option value="720p">720p</option>
                    <option value="1080p">1080p</option>
                    <option value="4k">4K</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="allowedFormats">Allowed Formats (comma-separated)</Label>
                  <Input
                    id="allowedFormats"
                    value={settings.video.allowedFormats.join(', ')}
                    onChange={(e) => handleChange('video', 'allowedFormats', e.target.value.split(',').map(f => f.trim()).filter(Boolean))}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-gray-800 pt-6">
                <div className="flex items-center gap-3">
                  <Switch
                    id="autoPublish"
                    checked={settings.video.autoPublish}
                    onCheckedChange={(checked) => handleChange('video', 'autoPublish', checked)}
                  />
                  <Label htmlFor="autoPublish" className="text-white">
                    Auto-publish videos after processing
                  </Label>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    id="generateThumbnails"
                    checked={settings.video.generateThumbnails}
                    onCheckedChange={(checked) => handleChange('video', 'generateThumbnails', checked)}
                  />
                  <Label htmlFor="generateThumbnails" className="text-white">
                    Generate thumbnails automatically
                  </Label>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    id="enableDRM"
                    checked={settings.video.enableDRM}
                    onCheckedChange={(checked) => handleChange('video', 'enableDRM', checked)}
                  />
                  <Label htmlFor="enableDRM" className="text-white">
                    Enable DRM protection
                  </Label>
                </div>
              </div>
              <Button onClick={() => handleSave('video')} disabled={saving === 'video'}>
                {saving === 'video' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Save Video Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Security Settings</CardTitle>
              <CardDescription>Authentication, sessions, and access control</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    min="5"
                    max="1440"
                    value={settings.security.sessionTimeout}
                    onChange={(e) => handleChange('security', 'sessionTimeout', parseInt(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
                  <Input
                    id="maxLoginAttempts"
                    type="number"
                    min="1"
                    max="20"
                    value={settings.security.maxLoginAttempts}
                    onChange={(e) => handleChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lockoutDuration">Lockout Duration (minutes)</Label>
                  <Input
                    id="lockoutDuration"
                    type="number"
                    min="1"
                    max="1440"
                    value={settings.security.lockoutDuration}
                    onChange={(e) => handleChange('security', 'lockoutDuration', parseInt(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="passwordMinLength">Minimum Password Length</Label>
                  <Input
                    id="passwordMinLength"
                    type="number"
                    min="8"
                    max="64"
                    value={settings.security.passwordMinLength}
                    onChange={(e) => handleChange('security', 'passwordMinLength', parseInt(e.target.value))}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-gray-800 pt-6">
                <div className="flex items-center gap-3">
                  <Switch
                    id="require2FAForAdmins"
                    checked={settings.security.require2FAForAdmins}
                    onCheckedChange={(checked) => handleChange('security', 'require2FAForAdmins', checked)}
                  />
                  <Label htmlFor="require2FAForAdmins" className="text-white">
                    Require 2FA for Admins
                  </Label>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    id="passwordRequireSpecial"
                    checked={settings.security.passwordRequireSpecial}
                    onCheckedChange={(checked) => handleChange('security', 'passwordRequireSpecial', checked)}
                  />
                  <Label htmlFor="passwordRequireSpecial" className="text-white">
                    Require Special Characters
                  </Label>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="corsOrigins">CORS Allowed Origins (one per line)</Label>
                <textarea
                  id="corsOrigins"
                  value={settings.security.corsOrigins.join('\n')}
                  onChange={(e) => handleChange('security', 'corsOrigins', e.target.value.split('\n').map(o => o.trim()).filter(Boolean))}
                  className="w-full bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 min-h-[100px] font-mono text-xs"
                />
              </div>
              <Button onClick={() => handleSave('security')} disabled={saving === 'security'}>
                {saving === 'security' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Save Security Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email */}
        <TabsContent value="email" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Email Settings</CardTitle>
              <CardDescription>Configure email delivery for notifications and verification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="emailProvider">Provider</Label>
                  <select
                    id="emailProvider"
                    value={settings.email.provider}
                    onChange={(e) => handleChange('email', 'provider', e.target.value)}
                    className="w-full bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
                  >
                    <option value="smtp">SMTP</option>
                    <option value="sendgrid">SendGrid</option>
                    <option value="mailgun">Mailgun</option>
                    <option value="postmark">Postmark</option>
                    <option value="resend">Resend</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fromEmail">From Email</Label>
                  <Input
                    id="fromEmail"
                    type="email"
                    value={settings.email.fromEmail}
                    onChange={(e) => handleChange('email', 'fromEmail', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fromName">From Name</Label>
                  <Input
                    id="fromName"
                    value={settings.email.fromName}
                    onChange={(e) => handleChange('email', 'fromName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpHost">SMTP Host</Label>
                  <Input
                    id="smtpHost"
                    value={settings.email.smtpHost}
                    onChange={(e) => handleChange('email', 'smtpHost', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpPort">SMTP Port</Label>
                  <Input
                    id="smtpPort"
                    type="number"
                    value={settings.email.smtpPort}
                    onChange={(e) => handleChange('email', 'smtpPort', parseInt(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpUser">SMTP Username</Label>
                  <Input
                    id="smtpUser"
                    value={settings.email.smtpUser}
                    onChange={(e) => handleChange('email', 'smtpUser', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtpPass">SMTP Password</Label>
                <SecretInput
                  key="smtpPass"
                  value={settings.email.smtpPass}
                  onChange={(v) => handleChange('email', 'smtpPass', v)}
                />
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="verifyConnection"
                  checked={settings.email.verifyConnection}
                  onCheckedChange={(checked) => handleChange('email', 'verifyConnection', checked)}
                />
                <Label htmlFor="verifyConnection" className="text-white">
                  Verify connection on save
                </Label>
              </div>
              <Button onClick={() => handleSave('email')} disabled={saving === 'email'}>
                {saving === 'email' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Save Email Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payments */}
        <TabsContent value="payments" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Settings</CardTitle>
              <CardDescription>Stripe configuration for subscriptions and payments</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <Switch
                  id="stripeEnabled"
                  checked={settings.payments.stripeEnabled}
                  onCheckedChange={(checked) => handleChange('payments', 'stripeEnabled', checked)}
                />
                <Label htmlFor="stripeEnabled" className="text-white text-lg">
                  Enable Stripe Payments
                </Label>
              </div>
              {settings.payments.stripeEnabled && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="stripePublishableKey">Publishable Key</Label>
                      <SecretInput
                        key="stripePublishableKey"
                        value={settings.payments.stripePublishableKey}
                        onChange={(v) => handleChange('payments', 'stripePublishableKey', v)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stripeSecretKey">Secret Key</Label>
                      <SecretInput
                        key="stripeSecretKey"
                        value={settings.payments.stripeSecretKey}
                        onChange={(v) => handleChange('payments', 'stripeSecretKey', v)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stripeWebhookSecret">Webhook Secret</Label>
                      <SecretInput
                        key="stripeWebhookSecret"
                        value={settings.payments.stripeWebhookSecret}
                        onChange={(v) => handleChange('payments', 'stripeWebhookSecret', v)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="currency">Currency</Label>
                      <select
                        id="currency"
                        value={settings.payments.currency}
                        onChange={(e) => handleChange('payments', 'currency', e.target.value)}
                        className="w-full bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
                      >
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                        <option value="CAD">CAD</option>
                        <option value="AUD">AUD</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="trialDays">Trial Period (days)</Label>
                      <Input
                        id="trialDays"
                        type="number"
                        min="0"
                        max="90"
                        value={settings.payments.trialDays}
                        onChange={(e) => handleChange('payments', 'trialDays', parseInt(e.target.value))}
                      />
                    </div>
                  </div>
                  <Button onClick={() => handleSave('payments')} disabled={saving === 'payments'}>
                    {saving === 'payments' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Payment Settings
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Storage */}
        <TabsContent value="storage" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Storage Settings</CardTitle>
              <CardDescription>Configure file storage and CDN</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="storageProvider">Storage Provider</Label>
                <select
                  id="storageProvider"
                  value={settings.storage.provider}
                  onChange={(e) => handleChange('storage', 'provider', e.target.value)}
                  className="w-full max-w-md bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
                >
                  <option value="local">Local Filesystem</option>
                  <option value="s3">Amazon S3</option>
                  <option value="gcs">Google Cloud Storage</option>
                  <option value="azure">Azure Blob Storage</option>
                  <option value="r2">Cloudflare R2</option>
                </select>
              </div>
              {settings.storage.provider !== 'local' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="s3Bucket">Bucket Name</Label>
                    <Input
                      id="s3Bucket"
                      value={settings.storage.s3Bucket}
                      onChange={(e) => handleChange('storage', 's3Bucket', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="s3Region">Region</Label>
                    <Input
                      id="s3Region"
                      value={settings.storage.s3Region}
                      onChange={(e) => handleChange('storage', 's3Region', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="s3AccessKey">Access Key</Label>
                    <SecretInput
                      key="s3AccessKey"
                      value={settings.storage.s3AccessKey}
                      onChange={(v) => handleChange('storage', 's3AccessKey', v)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="s3SecretKey">Secret Key</Label>
                    <SecretInput
                      key="s3SecretKey"
                      value={settings.storage.s3SecretKey}
                      onChange={(v) => handleChange('storage', 's3SecretKey', v)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="s3Endpoint">Custom Endpoint (optional)</Label>
                    <Input
                      id="s3Endpoint"
                      value={settings.storage.s3Endpoint}
                      onChange={(e) => handleChange('storage', 's3Endpoint', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cdnUrl">CDN URL</Label>
                    <Input
                      id="cdnUrl"
                      type="url"
                      value={settings.storage.cdnUrl}
                      onChange={(e) => handleChange('storage', 'cdnUrl', e.target.value)}
                    />
                  </div>
                </div>
              )}
              <Button onClick={() => handleSave('storage')} disabled={saving === 'storage'}>
                {saving === 'storage' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Save Storage Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Integrations</CardTitle>
              <CardDescription>Third-party service integrations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Mux */}
              <div className="border border-gray-800 rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-white">Mux Video</h3>
                    <p className="text-gray-400 text-sm">Video hosting, encoding, and streaming</p>
                  </div>
                  <Switch
                    id="muxEnabled"
                    checked={settings.integrations.muxEnabled}
                    onCheckedChange={(checked) => handleChange('integrations', 'muxEnabled', checked)}
                  />
                </div>
                {settings.integrations.muxEnabled && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-800">
                    <div className="space-y-2">
                      <Label htmlFor="muxTokenId">Token ID</Label>
                      <SecretInput
                        key="muxTokenId"
                        value={settings.integrations.muxTokenId}
                        onChange={(v) => handleChange('integrations', 'muxTokenId', v)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="muxTokenSecret">Token Secret</Label>
                      <SecretInput
                        key="muxTokenSecret"
                        value={settings.integrations.muxTokenSecret}
                        onChange={(v) => handleChange('integrations', 'muxTokenSecret', v)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="muxWebhookSecret">Webhook Secret</Label>
                      <SecretInput
                        key="muxWebhookSecret"
                        value={settings.integrations.muxWebhookSecret}
                        onChange={(v) => handleChange('integrations', 'muxWebhookSecret', v)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Sentry */}
              <div className="border border-gray-800 rounded-lg p-6 space-y-4">
                <h3 className="text-lg font-medium text-white">Sentry Error Tracking</h3>
                <div className="space-y-2">
                  <Label htmlFor="sentryDsn">DSN</Label>
                  <SecretInput
                    key="sentryDsn"
                    value={settings.integrations.sentryDsn}
                    onChange={(v) => handleChange('integrations', 'sentryDsn', v)}
                  />
                </div>
              </div>

              {/* Analytics */}
              <div className="border border-gray-800 rounded-lg p-6 space-y-4">
                <h3 className="text-lg font-medium text-white">Analytics</h3>
                <div className="space-y-2">
                  <Label htmlFor="analyticsId">Measurement ID (GA4) / Tracking ID</Label>
                  <Input
                    id="analyticsId"
                    value={settings.integrations.analyticsId}
                    onChange={(e) => handleChange('integrations', 'analyticsId', e.target.value)}
                    placeholder="G-XXXXXXXXXX"
                  />
                </div>
              </div>

              <Button onClick={() => handleSave('integrations')} disabled={saving === 'integrations'}>
                {saving === 'integrations' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Save Integration Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}