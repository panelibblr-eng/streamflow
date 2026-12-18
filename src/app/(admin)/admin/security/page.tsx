'use client'

import { useEffect, useState } from 'react'
import { Shield, AlertTriangle, Eye, UserCheck, UserX, Lock, Unlock, Loader2, Search, Filter, Download, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel } from '@/components/ui/dropdown'
import { formatDate, formatNumber } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface AuditLog {
  id: string
  action: string
  severity: 'INFO' | 'WARNING' | 'CRITICAL'
  userId: string | null
  ipAddress: string | null
  userAgent: string | null
  resourceType: string | null
  resourceId: string | null
  metadata: Record<string, any>
  createdAt: string
  user: { name: string | null; email: string } | null
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface Filters {
  search: string
  action: string
  severity: string
  dateFrom: string
  dateTo: string
  sort: string
  page: number
}

interface SecurityStats {
  totalEvents: number
  criticalEvents: number
  warningEvents: number
  failedLogins24h: number
  lockedAccounts: number
  activeSessions: number
  bannedUsers: number
  twoFAEnabled: number
}

export default function AdminSecurity() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [stats, setStats] = useState<SecurityStats | null>(null)
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 50, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [statsLoading, setStatsLoading] = useState(true)
  const [filters, setFilters] = useState<Filters>({
    search: '',
    action: '',
    severity: '',
    dateFrom: '',
    dateTo: '',
    sort: 'createdAt:desc',
    page: 1,
  })
  const [actions, setActions] = useState<Array<{ value: string; label: string }>>([])

  const fetchLogs = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value)
    })
    try {
      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`)
      if (!res.ok) throw new Error('Failed to fetch audit logs')
      const data = await res.json()
      setLogs(data.logs)
      setPagination(data.pagination)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/security/stats')
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setStatsLoading(false)
    }
  }

  const fetchActions = async () => {
    try {
      const res = await fetch('/api/admin/audit-actions')
      if (res.ok) {
        const data = await res.json()
        setActions(data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchLogs()
    fetchStats()
    fetchActions()
  }, [filters])

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }))
  }

  const getSeverityBadge = (severity: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
      INFO: 'default',
      WARNING: 'warning',
      CRITICAL: 'destructive',
    }
    return <Badge variant={variants[severity] || 'default'}>{severity}</Badge>
  }

  const getActionLabel = (action: string) => {
    const found = actions.find(a => a.value === action)
    return found ? found.label : action
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Security Center</h1>
          <p className="text-gray-400 mt-1">Monitor security events, audit logs, and platform safety</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchLogs} disabled={loading}>
            <RefreshCw className={cn('w-4 h-4 mr-2', loading && 'animate-spin')} />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Logs
          </Button>
        </div>
      </div>

      {/* Security Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Events</p>
                <p className="text-2xl font-bold text-white mt-1">{formatNumber(stats?.totalEvents || 0)}</p>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-xl">
                <Shield className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Critical Events</p>
                <p className="text-2xl font-bold text-red-400 mt-1">{formatNumber(stats?.criticalEvents || 0)}</p>
              </div>
              <div className="p-3 bg-red-500/10 rounded-xl">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Warnings (24h)</p>
                <p className="text-2xl font-bold text-yellow-400 mt-1">{formatNumber(stats?.warningEvents || 0)}</p>
              </div>
              <div className="p-3 bg-yellow-500/10 rounded-xl">
                <AlertTriangle className="w-6 h-6 text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Failed Logins (24h)</p>
                <p className="text-2xl font-bold text-orange-400 mt-1">{formatNumber(stats?.failedLogins24h || 0)}</p>
              </div>
              <div className="p-3 bg-orange-500/10 rounded-xl">
                <Unlock className="w-6 h-6 text-orange-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Locked Accounts</p>
                <p className="text-2xl font-bold text-red-400 mt-1">{formatNumber(stats?.lockedAccounts || 0)}</p>
              </div>
              <div className="p-3 bg-red-500/10 rounded-xl">
                <Lock className="w-6 h-6 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Active Sessions</p>
                <p className="text-2xl font-bold text-green-400 mt-1">{formatNumber(stats?.activeSessions || 0)}</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-xl">
                <UserCheck className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Banned Users</p>
                <p className="text-2xl font-bold text-red-400 mt-1">{formatNumber(stats?.bannedUsers || 0)}</p>
              </div>
              <div className="p-3 bg-red-500/10 rounded-xl">
                <UserX className="w-6 h-6 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">2FA Enabled</p>
                <p className="text-2xl font-bold text-blue-400 mt-1">{formatNumber(stats?.twoFAEnabled || 0)}</p>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-xl">
                <Shield className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-gray-900/50">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Search logs (user, IP, action)..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-10 bg-gray-800 border-gray-700"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <select
                value={filters.severity}
                onChange={(e) => handleFilterChange('severity', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
              >
                <option value="">All Severities</option>
                <option value="CRITICAL">Critical</option>
                <option value="WARNING">Warning</option>
                <option value="INFO">Info</option>
              </select>
              <select
                value={filters.action}
                onChange={(e) => handleFilterChange('action', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 min-w-[200px]"
              >
                <option value="">All Actions</option>
                {actions.map((action) => (
                  <option key={action.value} value={action.value}>{action.label}</option>
                ))}
              </select>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
                placeholder="From"
              />
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
                placeholder="To"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Audit Logs</CardTitle>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span>Page {pagination.page} of {pagination.totalPages}</span>
            <span>({formatNumber(pagination.total)} total)</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-red-500" />
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No audit logs found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-900/50">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Time</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Severity</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Action</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">User</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">IP Address</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden xl:table-cell">Resource</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {logs.map((log) => (
                      <tr key={log.id} className={cn('hover:bg-gray-800/50 transition-colors', log.severity === 'CRITICAL' && 'bg-red-500/5')}>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-300 font-mono">{formatDate(log.createdAt)}</span>
                        </td>
                        <td className="px-4 py-3">
                          {getSeverityBadge(log.severity)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm font-medium text-white">{getActionLabel(log.action)}</span>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-gray-700 rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-white">
                                {log.user?.name?.charAt(0).toUpperCase() || log.user?.email.charAt(0).toUpperCase() || '?'}
                              </span>
                            </div>
                            <span className="text-sm text-gray-300 truncate max-w-[150px]">
                              {log.user?.name || log.user?.email || 'System'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className="text-sm text-gray-400 font-mono">{log.ipAddress || '—'}</span>
                        </td>
                        <td className="px-4 py-3 hidden xl:table-cell">
                          {log.resourceType && (
                            <span className="text-sm text-gray-400">{log.resourceType}{log.resourceId && `: ${log.resourceId}`}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-gray-900 border-gray-700 w-80">
                              <DropdownMenuLabel className="text-white">Log Details</DropdownMenuLabel>
                              <div className="p-2 text-xs text-gray-400 font-mono bg-gray-800 rounded max-h-60 overflow-auto">
                                <pre>{JSON.stringify(log.metadata, null, 2)}</pre>
                              </div>
                              <DropdownMenuSeparator className="border-gray-700" />
                              <DropdownMenuItem className="text-gray-300 hover:text-white flex items-center gap-2">
                                <span className="font-mono text-xs">{log.id}</span>
                                <span>Copy ID</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pagination.page === 1}
                      onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pagination.page === pagination.totalPages}
                      onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}