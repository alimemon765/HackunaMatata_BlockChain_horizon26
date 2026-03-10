'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Users, TrendingUp } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function AdminPage() {
  const [stocks, setStocks] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [showStockForm, setShowStockForm] = useState(false)
  const [stockForm, setStockForm] = useState({
    symbol: '',
    name: '',
    contract_address: '',
    total_supply: '',
    current_price: '',
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [stocksRes, usersRes] = await Promise.all([
        api.get('/stocks'),
        api.get('/admin/users'),
      ])
      setStocks(stocksRes.data.stocks)
      setUsers(usersRes.data.users)
    } catch (error) {
      console.error('Error fetching data:', error)
    }
  }

  const handleCreateStock = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/admin/stocks', {
        ...stockForm,
        total_supply: stockForm.total_supply ? parseInt(stockForm.total_supply) : 0,
        current_price: stockForm.current_price ? parseFloat(stockForm.current_price) : 0,
      })
      toast.success('Stock created successfully!')
      setShowStockForm(false)
      setStockForm({
        symbol: '',
        name: '',
        contract_address: '',
        total_supply: '',
        current_price: '',
      })
      fetchData()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create stock')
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
            Admin Dashboard
          </h1>
          <motion.button
            onClick={() => setShowStockForm(!showStockForm)}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus className="w-5 h-5" />
            Create Stock
          </motion.button>
        </div>

        {/* Create Stock Form */}
        {showStockForm && (
          <motion.div
            className="glass p-6 rounded-xl mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-2xl font-bold mb-4">Create New Stock</h2>
            <form onSubmit={handleCreateStock} className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Symbol</label>
                <input
                  type="text"
                  value={stockForm.symbol}
                  onChange={(e) => setStockForm({ ...stockForm, symbol: e.target.value })}
                  className="w-full px-4 py-2 bg-black/30 border border-white/10 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  value={stockForm.name}
                  onChange={(e) => setStockForm({ ...stockForm, name: e.target.value })}
                  className="w-full px-4 py-2 bg-black/30 border border-white/10 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Contract Address</label>
                <input
                  type="text"
                  value={stockForm.contract_address}
                  onChange={(e) => setStockForm({ ...stockForm, contract_address: e.target.value })}
                  className="w-full px-4 py-2 bg-black/30 border border-white/10 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Total Supply</label>
                <input
                  type="number"
                  value={stockForm.total_supply}
                  onChange={(e) => setStockForm({ ...stockForm, total_supply: e.target.value })}
                  className="w-full px-4 py-2 bg-black/30 border border-white/10 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Current Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={stockForm.current_price}
                  onChange={(e) => setStockForm({ ...stockForm, current_price: e.target.value })}
                  className="w-full px-4 py-2 bg-black/30 border border-white/10 rounded-lg"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg font-semibold"
                >
                  Create Stock
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Stocks List */}
        <motion.div
          className="glass p-6 rounded-xl mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-6 h-6 text-cyan-400" />
            <h2 className="text-2xl font-bold">Stocks</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-2 text-gray-400">Symbol</th>
                  <th className="text-left py-2 text-gray-400">Name</th>
                  <th className="text-left py-2 text-gray-400">Price</th>
                  <th className="text-left py-2 text-gray-400">Supply</th>
                </tr>
              </thead>
              <tbody>
                {stocks.map((stock) => (
                  <tr key={stock.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 font-semibold">{stock.symbol}</td>
                    <td className="py-3">{stock.name}</td>
                    <td className="py-3">${stock.current_price}</td>
                    <td className="py-3">{stock.total_supply.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Users List */}
        <motion.div
          className="glass p-6 rounded-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-6 h-6 text-purple-400" />
            <h2 className="text-2xl font-bold">Users</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-2 text-gray-400">Name</th>
                  <th className="text-left py-2 text-gray-400">Email</th>
                  <th className="text-left py-2 text-gray-400">KYC Status</th>
                  <th className="text-left py-2 text-gray-400">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 font-semibold">{user.name}</td>
                    <td className="py-3">{user.email}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded text-xs ${
                        user.kyc_status === 'verified' ? 'bg-green-500/20 text-green-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {user.kyc_status}
                      </span>
                    </td>
                    <td className="py-3 text-sm text-gray-400">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>
  )
}
