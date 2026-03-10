'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, XCircle, Clock, Zap } from 'lucide-react'
import api from '@/lib/api'

export default function SettlementPage() {
  const [settlementData, setSettlementData] = useState<any>({
    pending: [],
    completed: [],
    failed: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSettlementData()
    const interval = setInterval(fetchSettlementData, 3000)
    return () => clearInterval(interval)
  }, [])

  const fetchSettlementData = async () => {
    try {
      const response = await api.get('/trades/settlements').catch(async () => {
        return await api.get('/trades/settlement')
      })
      setSettlementData(response.data)
    } catch (error) {
      console.error('Error fetching settlement data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'settled':
        return <CheckCircle className="w-5 h-5 text-green-400" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-400" />
      default:
        return <Clock className="w-5 h-5 text-yellow-400" />
    }
  }

  return (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Settlement Monitor
          </h1>
          <motion.div
            className="flex items-center gap-2 text-cyan-400"
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Zap className="w-5 h-5" />
            <span className="text-sm">Live Updates</span>
          </motion.div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <motion.div
            className="glass p-6 rounded-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Pending</p>
                <p className="text-3xl font-bold text-yellow-400">
                  {settlementData.pending?.length || 0}
                </p>
              </div>
              <Clock className="w-12 h-12 text-yellow-400 opacity-50" />
            </div>
          </motion.div>

          <motion.div
            className="glass p-6 rounded-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Completed</p>
                <p className="text-3xl font-bold text-green-400">
                  {settlementData.completed?.length || 0}
                </p>
              </div>
              <CheckCircle className="w-12 h-12 text-green-400 opacity-50" />
            </div>
          </motion.div>

          <motion.div
            className="glass p-6 rounded-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Failed</p>
                <p className="text-3xl font-bold text-red-400">
                  {settlementData.failed?.length || 0}
                </p>
              </div>
              <XCircle className="w-12 h-12 text-red-400 opacity-50" />
            </div>
          </motion.div>
        </div>

        {/* Pending Settlements */}
        <motion.div
          className="glass p-6 rounded-xl mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-2xl font-bold mb-4">Pending Settlements</h2>
          <div className="space-y-2">
            {settlementData.pending?.slice(0, 10).map((trade: any, index: number) => (
              <motion.div
                key={trade.trade_id}
                className="flex items-center justify-between p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
              >
                <div className="flex items-center gap-4">
                  {getStatusIcon(trade.status)}
                  <div>
                    <p className="font-semibold">{trade.stock_symbol}</p>
                    <p className="text-sm text-gray-400">
                      {trade.quantity} shares @ ${trade.price}
                    </p>
                    {trade.blockchain_tx_hash && (
                      <p className="text-xs text-cyan-400 break-all">
                        Tx: {trade.blockchain_tx_hash}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-400">
                    {new Date(trade.created_at).toLocaleTimeString()}
                  </p>
                  <p className="text-xs text-yellow-400">Settling...</p>
                </div>
              </motion.div>
            ))}
            {settlementData.pending?.length === 0 && (
              <p className="text-gray-400 text-center py-8">No pending settlements</p>
            )}
          </div>
        </motion.div>

        {/* Completed Settlements */}
        <motion.div
          className="glass p-6 rounded-xl mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="text-2xl font-bold mb-4">Recent Settlements</h2>
          <div className="space-y-2">
            {settlementData.completed?.slice(0, 10).map((trade: any, index: number) => (
              <motion.div
                key={trade.trade_id}
                className="flex items-center justify-between p-4 bg-green-500/10 rounded-lg border border-green-500/20"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
              >
                <div className="flex items-center gap-4">
                  {getStatusIcon(trade.status)}
                  <div>
                    <p className="font-semibold">{trade.stock_symbol}</p>
                    <p className="text-sm text-gray-400">
                      {trade.quantity} shares @ ${trade.price}
                    </p>
                    {trade.blockchain_tx_hash && (
                      <p className="text-xs text-cyan-400 break-all">
                        Tx: {trade.blockchain_tx_hash}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-400">
                    {trade.settled_at
                      ? new Date(trade.settled_at).toLocaleTimeString()
                      : new Date(trade.created_at).toLocaleTimeString()}
                  </p>
                  {trade.settlement_time_seconds && (
                    <p className="text-xs text-green-400">
                      Settled in {trade.settlement_time_seconds}s
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
            {settlementData.completed?.length === 0 && (
              <p className="text-gray-400 text-center py-8">No completed settlements</p>
            )}
          </div>
        </motion.div>
      </motion.div>
  )
}
