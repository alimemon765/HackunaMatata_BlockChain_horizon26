'use client'

import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { ArrowUp, ArrowDown, TrendingUp } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import api from '@/lib/api'
import toast from 'react-hot-toast'

export default function TradingPage() {
  const [stocks, setStocks] = useState<any[]>([])
  const [selectedStock, setSelectedStock] = useState<string>('')
  const [orderType, setOrderType] = useState<'BUY' | 'SELL'>('BUY')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('')
  const [orderBook, setOrderBook] = useState<any>({ buyOrders: [], sellOrders: [] })
  const [loading, setLoading] = useState(false)
  const [priceHistory, setPriceHistory] = useState<Record<string, any[]>>({})

  useEffect(() => {
    fetchStocks()
  }, [])

  useEffect(() => {
    if (selectedStock) {
      fetchOrderBook()
      const interval = setInterval(fetchOrderBook, 5000)
      return () => clearInterval(interval)
    }
  }, [selectedStock])

  const fetchStocks = async () => {
    try {
      const response = await api.get('/stocks')
      const fetchedStocks = response.data.stocks || []
      setStocks(fetchedStocks)
      if (fetchedStocks.length > 0) {
        setSelectedStock(fetchedStocks[0].symbol)
        // Auto-fill initial price from first stock
        if (fetchedStocks[0].current_price) {
          setPrice(String(fetchedStocks[0].current_price))
        }
      }
    } catch (error) {
      console.error('Error fetching stocks:', error)
    }
  }

  const fetchOrderBook = async () => {
    try {
      const response = await api.get(`/orders/book/${selectedStock}`)
      setOrderBook(response.data)
    } catch (error) {
      console.error('Error fetching order book:', error)
    }
  }

  // Simulated live price updates and history using random walk
  useEffect(() => {
    if (!selectedStock) return

    const interval = setInterval(() => {
      setStocks((prev) => {
        const updated = prev.map((stock) => {
          if (stock.symbol !== selectedStock) return stock
          const current = Number(stock.current_price ?? stock.price ?? 100)
          const delta = Math.round((Math.random() * 4 - 2) * 100) / 100
          const nextPrice = Math.max(1, current + delta)
          return { ...stock, current_price: nextPrice }
        })
        return updated
      })

      setPriceHistory((prev) => {
        const now = new Date()
        const timeLabel = `${now.getHours().toString().padStart(2, '0')}:${now
          .getMinutes()
          .toString()
          .padStart(2, '0')}`

        const currentStock = stocks.find((s) => s.symbol === selectedStock)
        const currentPrice = Number(currentStock?.current_price ?? currentStock?.price ?? 100)

        const history = prev[selectedStock] || []
        const nextHistory = [...history, { time: timeLabel, price: currentPrice, volume: Math.floor(Math.random() * 100) + 1 }]
        // Keep last 60 points
        return {
          ...prev,
          [selectedStock]: nextHistory.slice(-60),
        }
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [selectedStock, stocks])

  // Auto-fill price when stock selection changes
  useEffect(() => {
    if (!selectedStock || stocks.length === 0) return
    const stock = stocks.find((s) => s.symbol === selectedStock)
    if (stock?.current_price) {
      setPrice(String(stock.current_price))
    }
  }, [selectedStock, stocks])

  const currentStock = useMemo(
    () => stocks.find((s) => s.symbol === selectedStock),
    [stocks, selectedStock]
  )

  const currentHistory = priceHistory[selectedStock] || []

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await api.post('/orders', {
        stock_symbol: selectedStock,
        type: orderType,
        price: parseFloat(price),
        quantity: parseInt(quantity),
      })
      toast.success(`${orderType} order placed successfully!`)
      setPrice('')
      setQuantity('')
      fetchOrderBook()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
          Trading
        </h1>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Order Form */}
          <motion.div
            className="glass p-6 rounded-xl"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h2 className="text-2xl font-bold mb-4">Place Order</h2>

            {/* Live price ticker */}
            {currentStock && (
              <div className="mb-4 flex items-center justify-between text-sm">
                <span className="text-gray-400">Live Price ({currentStock.symbol})</span>
                <motion.span
                  key={currentStock.current_price}
                  initial={{ scale: 1 }}
                  animate={{
                    scale: [1, 1.05, 1],
                    color:
                      Number(currentStock.current_price) >= Number(price || currentStock.current_price)
                        ? '#4ade80'
                        : '#f97373',
                  }}
                  transition={{ duration: 0.5 }}
                  className="font-semibold"
                >
                  ${Number(currentStock.current_price ?? 0).toFixed(2)}
                </motion.span>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Stock</label>
                <select
                  value={selectedStock}
                  onChange={(e) => setSelectedStock(e.target.value)}
                  className="w-full px-4 py-2 bg-black/30 border border-white/10 rounded-lg focus:outline-none focus:border-cyan-400"
                >
                  {stocks.map((stock) => (
                    <option key={stock.symbol} value={stock.symbol}>
                      {stock.symbol} - {stock.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Order Type</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderType('BUY')}
                    className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
                      orderType === 'BUY'
                        ? 'bg-green-500 text-white'
                        : 'bg-black/30 text-gray-400 hover:bg-black/50'
                    }`}
                  >
                    <ArrowUp className="w-5 h-5 inline mr-2" />
                    BUY
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType('SELL')}
                    className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
                      orderType === 'SELL'
                        ? 'bg-red-500 text-white'
                        : 'bg-black/30 text-gray-400 hover:bg-black/50'
                    }`}
                  >
                    <ArrowDown className="w-5 h-5 inline mr-2" />
                    SELL
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Price</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  step="0.01"
                  className="w-full px-4 py-2 bg-black/30 border border-white/10 rounded-lg focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Quantity</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-4 py-2 bg-black/30 border border-white/10 rounded-lg focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                className={`w-full py-3 rounded-lg font-semibold ${
                  orderType === 'BUY'
                    ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                    : 'bg-gradient-to-r from-red-500 to-rose-500'
                } hover:scale-105 transition-transform disabled:opacity-50`}
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
              >
                {loading ? 'Placing...' : `Place ${orderType} Order`}
              </motion.button>
            </form>
          </motion.div>

          {/* Order Book */}
          <motion.div
            className="glass p-6 rounded-xl md:col-span-2 space-y-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h2 className="text-2xl font-bold mb-4 flex items-center justify-between">
              <span>Order Book - {selectedStock}</span>
              <span className="text-sm text-gray-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                Live market data (simulated)
              </span>
            </h2>

            {/* Price chart */}
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={currentHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="time" stroke="#888" />
                  <YAxis stroke="#888" domain={['dataMin', 'dataMax']} />
                  <Tooltip contentStyle={{ background: '#020617', border: '1px solid #1e293b' }} />
                  <Line
                    type="monotone"
                    dataKey="price"
                    stroke="#22d3ee"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Volume bars */}
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentHistory}>
                  <XAxis dataKey="time" hide />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: '#020617', border: '1px solid #1e293b' }} />
                  <Bar dataKey="volume" fill="#4ade80" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10">
              {/* Sell Orders */}
              <div>
                <h3 className="text-lg font-semibold mb-2 text-red-400">Sell Orders</h3>
                <div className="space-y-1 max-h-96 overflow-y-auto">
                  {orderBook.sellOrders?.slice(0, 10).map((order: any, index: number) => (
                    <motion.div
                      key={order.order_id}
                      className="flex justify-between p-2 bg-red-500/10 rounded text-sm"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <span>{order.quantity}</span>
                      <span className="font-semibold">${order.price}</span>
                    </motion.div>
                  ))}
                  {orderBook.sellOrders?.length === 0 && (
                    <p className="text-gray-400 text-sm">No sell orders</p>
                  )}
                </div>
              </div>

              {/* Buy Orders */}
              <div>
                <h3 className="text-lg font-semibold mb-2 text-green-400">Buy Orders</h3>
                <div className="space-y-1 max-h-96 overflow-y-auto">
                  {orderBook.buyOrders?.slice(0, 10).reverse().map((order: any, index: number) => (
                    <motion.div
                      key={order.order_id}
                      className="flex justify-between p-2 bg-green-500/10 rounded text-sm"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <span>{order.quantity}</span>
                      <span className="font-semibold">${order.price}</span>
                    </motion.div>
                  ))}
                  {orderBook.buyOrders?.length === 0 && (
                    <p className="text-gray-400 text-sm">No buy orders</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
  )
}
