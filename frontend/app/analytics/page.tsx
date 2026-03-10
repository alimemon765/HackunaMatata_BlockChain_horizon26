'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import api from '@/lib/api'

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
    const interval = setInterval(fetchAnalytics, 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchAnalytics = async () => {
    try {
      // Prefer system-wide analytics; fall back to legacy endpoint if needed
      const response = await api.get('/analytics/system').catch(async () => {
        return await api.get('/analytics')
      })
      setAnalytics(response.data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const pieData = [
    { name: 'Successful', value: analytics?.successfulSettlements || 0 },
    { name: 'Failed', value: analytics?.failedSettlements || 0 },
  ]

  const COLORS = ['#00f0ff', '#ff00ff']

  const chartData = analytics?.tradesByHour?.map((item: any) => ({
    hour: new Date(item.hour).getHours(),
    trades: parseInt(item.count),
  })) || []

  return (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
          Analytics
        </h1>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <motion.div
            className="glass p-6 rounded-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <p className="text-gray-400 text-sm mb-1">Total Trades</p>
            <p className="text-3xl font-bold">{analytics?.totalTrades || 0}</p>
          </motion.div>

          <motion.div
            className="glass p-6 rounded-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <p className="text-gray-400 text-sm mb-1">Success Rate</p>
            <p className="text-3xl font-bold text-green-400">
              {analytics?.totalTrades > 0
                ? Math.round(
                    ((analytics?.successfulSettlements || 0) / analytics.totalTrades) * 100
                  )
                : 0}
              %
            </p>
          </motion.div>

          <motion.div
            className="glass p-6 rounded-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <p className="text-gray-400 text-sm mb-1">Avg Settlement Time</p>
            <p className="text-3xl font-bold text-cyan-400">
              {(analytics?.avgSettlementTimeSeconds ?? analytics?.avgSettlementTime ?? 0)}s
            </p>
          </motion.div>

          <motion.div
            className="glass p-6 rounded-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <p className="text-gray-400 text-sm mb-1">Total Volume</p>
            <p className="text-3xl font-bold">
              ${(analytics?.totalVolume || 0).toLocaleString()}
            </p>
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <motion.div
            className="glass p-6 rounded-xl"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h2 className="text-xl font-bold mb-4">Trades by Hour</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="hour" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333' }} />
                <Bar dataKey="trades" fill="#00f0ff" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div
            className="glass p-6 rounded-xl"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h2 className="text-xl font-bold mb-4">Settlement Status</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333' }} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Comparison */}
        <motion.div
          className="glass p-6 rounded-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <h2 className="text-xl font-bold mb-4">Settlement Speed Comparison</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-2 text-red-400">Traditional System</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Settlement Time</span>
                  <span className="font-bold">T+1 (24 hours)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Risk</span>
                  <span className="font-bold">High</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Transparency</span>
                  <span className="font-bold">Low</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2 text-green-400">ChainSettle</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Settlement Time</span>
                  <span className="font-bold text-green-400">
                    {(analytics?.avgSettlementTimeSeconds ?? analytics?.avgSettlementTime ?? 0)} seconds
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Risk</span>
                  <span className="font-bold text-green-400">Low (Atomic)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Transparency</span>
                  <span className="font-bold text-green-400">High (Blockchain)</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
  )
}
