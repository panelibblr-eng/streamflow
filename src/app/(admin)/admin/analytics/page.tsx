'use client'

import { useEffect, useState } from 'react'
import { BarChart3, Users, Eye, TrendingUp, DollarSign, Clock, Loader2, ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatNumber, formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface AnalyticsData {
  overview: {
    totalUsers: number
    activeUsers24h: number
    activeUsers7d: number
    activeUsers30d: number
    totalViews: number
    views24h: number
    views7d: number
    views30d: number
    totalRevenue: number
    revenue24h: number
    revenue7d: number
    revenue30d: number
    avgWatchTime: number
    completionRate: number
  }
  viewsChart: Array<{ date: string; views: number; users: number }>
  topVideos: Array<{ id: string; title: string; views: number; avgWatchTime: number; completionRate: number }>
  topCategories: Array<{ name: string; views: number; videos: number }>
  userGrowth: Array<{ date: string; signups: number; active: number }>
  deviceBreakdown: Array<{ device: string; count: number; percentage: number }>
  geographicData: Array<{ country: string; users: number; views: number }>
}

export default function AdminAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('7d')

  useEffect(() => {
    fetch(`/api/admin/analytics?range=${timeRange}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch analytics')
        return res.json()
      })
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [timeRange])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    )
  }

  const statCards = [
    {
      name: 'Total Users',
      value: formatNumber(data?.overview.totalUsers || 0),
      change: `+${formatNumber(data?.overview.activeUsers24h || 0)} (24h)`,
      icon: Users,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
    },
    {
      name: 'Active (7d)',
      value: formatNumber(data?.overview.activeUsers7d || 0),
      change: `${data?.overview.totalUsers ? Math.round((data.overview.activeUsers7d / data.overview.totalUsers) * 100) : 0}% of total`,
      icon: TrendingUp,
      color: 'text-green-400',
      bg: 'bg-green-500/10',
    },
    {
      name: 'Total Views',
      value: formatNumber(data?.overview.totalViews || 0),
      change: `+${formatNumber(data?.overview.views24h || 0)} (24h)`,
      icon: Eye,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
    },
    {
      name: 'Revenue',
      value: `$${formatNumber(data?.overview.totalRevenue || 0)}`,
      change: `+$${formatNumber(data?.overview.revenue24h || 0)} (24h)`,
      icon: DollarSign,
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
    },
    {
      name: 'Avg Watch Time',
      value: `${Math.floor((data?.overview.avgWatchTime || 0) / 60)}m ${Math.round((data?.overview.avgWatchTime || 0) % 60)}s`,
      change: `${data?.overview.completionRate || 0}% completion`,
      icon: Clock,
      color: 'text-orange-400',
      bg: 'bg-orange-500/10',
    },
    {
      name: 'Completion Rate',
      value: `${data?.overview.completionRate || 0}%`,
      change: 'Target: 70%+',
      icon: BarChart3,
      color: 'text-red-400',
      bg: 'bg-red-500/10',
    },
  ]

  const renderBar = (value: number, max: number, color: string) => (
    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
      <div
        className={cn('h-full rounded-full transition-all', color)}
        style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }}
      />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <p className="text-gray-400 mt-1">Platform performance and user engagement metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="bg-gray-800 border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.name} className="hover:border-gray-700 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">{stat.name}</p>
                  <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                </div>
                <div className={cn(stat.bg, 'p-3 rounded-xl')}>
                  <stat.icon className={cn('w-6 h-6', stat.color)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Views Over Time */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Views Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 space-y-4">
              {data?.viewsChart.map((point, i) => (
                <div key={point.date} className="flex items-end gap-2 h-12">
                  <div className="flex-1 flex items-end justify-center">
                    <div
                      className="w-full bg-gradient-to-t from-red-500 to-red-400 rounded-t"
                      style={{ height: `${data?.viewsChart && data.viewsChart.length > 0 ? (point.views / Math.max(...data.viewsChart.map(p => p.views))) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex justify-between text-xs text-gray-500">
                {data?.viewsChart.map((point, i) => (
                  <span key={point.date} className="w-full text-center">{i % 2 === 0 ? point.date.split('-').slice(1).join('-') : ''}</span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Growth */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">User Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 space-y-4">
              {data?.userGrowth.map((point, i) => (
                <div key={point.date} className="flex items-end gap-2 h-12">
                  <div className="flex-1 flex items-end justify-center">
                    <div
                      className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t"
                      style={{ height: `${data?.userGrowth && data.userGrowth.length > 0 ? (point.signups / Math.max(...data.userGrowth.map(p => p.signups))) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex justify-between text-xs text-gray-500">
                {data?.userGrowth.map((point, i) => (
                  <span key={point.date} className="w-full text-center">{i % 2 === 0 ? point.date.split('-').slice(1).join('-') : ''}</span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Videos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Top Videos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.topVideos.slice(0, 10).map((video, index) => (
                <div key={video.id} className="flex items-center gap-3 py-2 border-b border-gray-800 last:border-0">
                  <span className="w-6 text-center text-gray-400 font-medium">#{index + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{video.title}</p>
                    <div className="flex gap-4 text-xs text-gray-400 mt-1">
                      <span>{formatNumber(video.views)} views</span>
                      <span>{Math.floor(video.avgWatchTime / 60)}m avg</span>
                      <span>{video.completionRate}% complete</span>
                    </div>
                  </div>
                  <div className="w-24 h-4 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-red-500 to-red-400 rounded-full"
                      style={{ width: `${video.completionRate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Categories */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Top Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.topCategories.slice(0, 10).map((cat, index) => (
                <div key={cat.name} className="flex items-center gap-3 py-2 border-b border-gray-800 last:border-0">
                  <span className="w-6 text-center text-gray-400 font-medium">#{index + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{cat.name}</p>
                    <div className="flex gap-4 text-xs text-gray-400 mt-1">
                      <span>{formatNumber(cat.views)} views</span>
                      <span>{cat.videos} videos</span>
                    </div>
                  </div>
                  <div className="w-24 h-4 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full"
                      style={{ width: `${data?.topCategories && data.topCategories.length > 0 ? (cat.views / Math.max(...data.topCategories.map(c => c.views))) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Device Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.deviceBreakdown.map((device) => (
                <div key={device.device} className="flex items-center gap-3 py-2">
                  <span className="w-24 text-sm font-medium text-gray-300 capitalize">{device.device}</span>
                  <div className="flex-1 h-4 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full"
                      style={{ width: `${device.percentage}%` }}
                    />
                  </div>
                  <span className="w-20 text-right text-sm text-gray-400">{device.percentage}%</span>
                  <span className="w-24 text-right text-sm text-gray-400">{formatNumber(device.count)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Geographic Data */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Countries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.geographicData.slice(0, 10).map((geo, index) => (
                <div key={geo.country} className="flex items-center gap-3 py-2 border-b border-gray-800 last:border-0">
                  <span className="w-6 text-center text-gray-400 font-medium">#{index + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white">{geo.country}</p>
                    <div className="flex gap-4 text-xs text-gray-400 mt-1">
                      <span>{formatNumber(geo.users)} users</span>
                      <span>{formatNumber(geo.views)} views</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}