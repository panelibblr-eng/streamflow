'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Users, Video, Eye, TrendingUp, DollarSign, AlertTriangle, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatNumber, formatDate, cn } from '@/lib/utils'

interface Stats {
  totalUsers: number
  totalVideos: number
  totalViews: number
  totalRevenue: number
  activeUsers: number
  pendingVideos: number
  recentSignups: Array<{
    id: string
    name: string
    email: string
    createdAt: string
  }>
  topVideos: Array<{
    id: string
    title: string
    views: number
    createdAt: string
  }>
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch stats')
        return res.json()
      })
      .then(data => {
        setStats(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-400">{error}</p>
      </div>
    )
  }

  const statCards = stats ? [
    { name: 'Total Users', value: formatNumber(stats.totalUsers || 0), icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10', href: '/admin/users' },
    { name: 'Total Videos', value: formatNumber(stats.totalVideos || 0), icon: Video, color: 'text-green-400', bg: 'bg-green-500/10', href: '/admin/content' },
    { name: 'Total Views', value: formatNumber(stats.totalViews || 0), icon: Eye, color: 'text-purple-400', bg: 'bg-purple-500/10', href: '/admin/analytics' },
    { name: 'Revenue', value: `$${formatNumber(stats.totalRevenue || 0)}`, icon: DollarSign, color: 'text-yellow-400', bg: 'bg-yellow-500/10', href: '/admin/analytics' },
    { name: 'Active Users (24h)', value: formatNumber(stats.activeUsers || 0), icon: TrendingUp, color: 'text-orange-400', bg: 'bg-orange-500/10', href: '/admin/analytics' },
    { name: 'Pending Videos', value: formatNumber(stats.pendingVideos || 0), icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10', href: '/admin/content?status=PENDING' },
  ] : []

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">Overview of your platform metrics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/content/new">Add Video</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/users/new">Invite User</Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.name} className="hover:border-gray-700 transition-colors">
            <Link href={stat.href} className="block">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-400">{stat.name}</p>
                    <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                  </div>
                  <div className={cn(stat.bg, 'p-3 rounded-xl')}>
                    <stat.icon className={cn('w-6 h-6', stat.color)} />
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>
        ))}
      </div>

      {/* Recent Activity & Top Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Signups */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Signups</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/users">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!stats?.recentSignups?.length ? (
              <p className="text-gray-400 text-center py-8">No recent signups</p>
            ) : (
              <div className="space-y-3">
                {stats.recentSignups.slice(0, 5).map((user) => (
                  <div key={user.id} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-white">{user.name?.charAt(0).toUpperCase() || 'U'}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{user.name}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400">{formatDate(user.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Videos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Top Performing Videos</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/analytics">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!stats?.topVideos?.length ? (
              <p className="text-gray-400 text-center py-8">No video data yet</p>
            ) : (
              <div className="space-y-3">
                {stats.topVideos.slice(0, 5).map((video, index) => (
                  <div key={video.id} className="flex items-center gap-3 py-2 border-b border-gray-800 last:border-0">
                    <span className="w-6 text-center text-gray-400 font-medium">#{index + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{video.title}</p>
                      <p className="text-xs text-gray-400">{formatNumber(video.views)} views</p>
                    </div>
                    <span className="text-sm font-medium text-white">{formatDate(video.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}