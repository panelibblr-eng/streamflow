'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search, Filter, Plus, MoreVertical, Edit, Trash2, Shield, UserCheck, UserX, Mail, Loader2, ChevronLeft, ChevronRight, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown'
import { Badge } from '@/components/ui/badge'
import { formatDate, formatNumber } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/toast'

interface User {
  id: string
  name: string | null
  email: string
  image: string | null
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN'
  subscriptionTier: 'FREE' | 'STANDARD' | 'PREMIUM'
  emailVerified: string | null
  banned: boolean
  banReason: string | null
  createdAt: string
  updatedAt: string
  twoFactorEnabled: boolean
  _count: { devices: number; watchHistory: number; favorites: number; invitationsSent: number }
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface Filters {
  search: string
  role: string
  tier: string
  banned: string
  sort: string
  page: number
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<Filters>({
    search: '',
    role: '',
    tier: '',
    banned: '',
    sort: 'createdAt:desc',
    page: 1,
  })
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchUsers = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value)
    })
    try {
      const res = await fetch(`/api/admin/users?${params.toString()}`)
      if (!res.ok) throw new Error('Failed to fetch users')
      const data = await res.json()
      setUsers(data.users)
      setPagination(data.pagination)
    } catch (err) {
      console.error(err)
      toast.error('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [filters])

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }))
  }

  const handleAction = async (userId: string, action: string, data?: any) => {
    setActionLoading(userId)
    try {
      let updateData: any = {}
      if (action === 'ban') updateData = { banned: true, banReason: data?.reason }
      else if (action === 'unban') updateData = { banned: false, banReason: null }
      else if (action === 'promote') updateData = { role: data?.role }
      else if (action === 'demote') updateData = { role: data?.role }
      else if (action === 'delete') {
        if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return
        const res = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' })
        if (!res.ok) throw new Error('Failed to delete user')
        toast.success('User deleted successfully')
        fetchUsers()
        return
      }

      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      })
      if (!res.ok) throw new Error('Action failed')

      const actionMessages: Record<string, string> = {
        ban: 'User banned successfully',
        unban: 'User unbanned successfully',
        promote: 'User promoted successfully',
        demote: 'User demoted successfully',
      }
      toast.success(actionMessages[action] || 'Action completed')
      fetchUsers()
    } catch (err) {
      console.error(err)
      toast.error('Failed to perform action')
    } finally {
      setActionLoading(null)
    }
  }

  const getRoleBadge = (role: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success'> = {
      SUPER_ADMIN: 'destructive',
      ADMIN: 'success',
      USER: 'default',
    }
    return <Badge variant={variants[role] || 'default'}>{role}</Badge>
  }

  const getTierBadge = (tier: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline' | 'success' | 'warning'> = {
      FREE: 'secondary',
      STANDARD: 'default',
      PREMIUM: 'success',
    }
    return <Badge variant={variants[tier] || 'default'}>{tier}</Badge>
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">User Management</h1>
          <p className="text-gray-400 mt-1">Manage user accounts, roles, and permissions</p>
        </div>
        <Button asChild>
          <Link href="/admin/users/new">
            <Plus className="w-4 h-4 mr-2" />
            Add User
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-gray-900/50">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Search users..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-10 bg-gray-800 border-gray-700"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <select
                value={filters.role}
                onChange={(e) => handleFilterChange('role', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
              >
                <option value="">All Roles</option>
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="ADMIN">Admin</option>
                <option value="USER">User</option>
              </select>
              <select
                value={filters.tier}
                onChange={(e) => handleFilterChange('tier', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
              >
                <option value="">All Tiers</option>
                <option value="FREE">Free</option>
                <option value="STANDARD">Standard</option>
                <option value="PREMIUM">Premium</option>
              </select>
              <select
                value={filters.banned}
                onChange={(e) => handleFilterChange('banned', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
              >
                <option value="">All Status</option>
                <option value="false">Active</option>
                <option value="true">Banned</option>
              </select>
              <select
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
              >
                <option value="createdAt:desc">Newest First</option>
                <option value="createdAt:asc">Oldest First</option>
                <option value="name:asc">Name A-Z</option>
                <option value="name:desc">Name Z-A</option>
                <option value="email:asc">Email A-Z</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-red-500" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400">No users found</p>
              <Button variant="outline" asChild className="mt-4">
                <Link href="/admin/users/new">Add your first user</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-900/50">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">User</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Role</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Tier</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Devices</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Watch History</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Joined</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {users.map((user) => (
                      <tr key={user.id} className={cn('hover:bg-gray-800/50 transition-colors', user.banned && 'opacity-50')}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                              {user.image ? (
                                <img src={user.image} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-sm font-medium text-white">{user.name?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <Link href={`/admin/users/${user.id}`} className="font-medium text-white hover:text-red-400 truncate block">
                                {user.name || 'Unnamed User'}
                              </Link>
                              <p className="text-xs text-gray-400 truncate">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          {getRoleBadge(user.role)}
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          {getTierBadge(user.subscriptionTier)}
                        </td>
                        <td className="px-4 py-3">
                          {user.banned ? (
                            <Badge variant="destructive" className="flex items-center gap-1">
                              <UserX className="w-3 h-3" />
                              Banned
                            </Badge>
                          ) : user.emailVerified ? (
                            <Badge variant="success" className="flex items-center gap-1">
                              <UserCheck className="w-3 h-3" />
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="warning" className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              Unverified
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className="text-sm text-gray-300">{user._count.devices}</span>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className="text-sm text-gray-300">{user._count.watchHistory}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-400">{formatDate(user.createdAt)}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white" disabled={actionLoading === user.id}>
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-gray-900 border-gray-700">
                              <DropdownMenuItem asChild className="text-gray-300 hover:text-white">
                                <Link href={`/admin/users/${user.id}`}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild className="text-gray-300 hover:text-white">
                                <Link href={`/admin/users/${user.id}/edit`}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="border-gray-700" />
                              {!user.banned ? (
                                <DropdownMenuItem
                                  onClick={() => handleAction(user.id, 'ban', { reason: prompt('Ban reason:') || 'Policy violation' })}
                                  className="text-red-400 hover:text-red-300 flex items-center gap-2"
                                  disabled={actionLoading === user.id}
                                >
                                  <UserX className="w-4 h-4" />
                                  Ban User
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() => handleAction(user.id, 'unban')}
                                  className="text-green-400 hover:text-green-300 flex items-center gap-2"
                                  disabled={actionLoading === user.id}
                                >
                                  <UserCheck className="w-4 h-4" />
                                  Unban User
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator className="border-gray-700" />
                              {user.role !== 'SUPER_ADMIN' && (
                                <>
                                  {user.role === 'USER' && (
                                    <DropdownMenuItem
                                      onClick={() => handleAction(user.id, 'promote', { role: 'ADMIN' })}
                                      className="text-yellow-400 hover:text-yellow-300 flex items-center gap-2"
                                      disabled={actionLoading === user.id}
                                    >
                                      <Shield className="w-4 h-4" />
                                      Make Admin
                                    </DropdownMenuItem>
                                  )}
                                  {user.role === 'ADMIN' && (
                                    <DropdownMenuItem
                                      onClick={() => handleAction(user.id, 'demote', { role: 'USER' })}
                                      className="text-gray-400 hover:text-gray-300 flex items-center gap-2"
                                      disabled={actionLoading === user.id}
                                    >
                                      <Shield className="w-4 h-4" />
                                      Revoke Admin
                                    </DropdownMenuItem>
                                  )}
                                </>
                              )}
                              <DropdownMenuSeparator className="border-gray-700" />
                              <DropdownMenuItem
                                onClick={() => handleAction(user.id, 'delete')}
                                className="text-red-400 hover:text-red-300 flex items-center gap-2"
                                disabled={actionLoading === user.id}
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete User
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
                  <p className="text-sm text-gray-400">
                    Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pagination.page === 1}
                      onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-sm text-gray-300 px-3">
                      Page {pagination.page} of {pagination.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pagination.page === pagination.totalPages}
                      onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                    >
                      <ChevronRight className="w-4 h-4" />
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