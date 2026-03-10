import { useState, useEffect } from 'react'
import { TickerData, MARKETS } from '../types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export function useTicker() {
  const [tickers, setTickers] = useState<Record<string, TickerData>>({})

  useEffect(() => {
    const markets = MARKETS.map((m) => m.code).join(',')

    const fetchTickers = () => {
      fetch(`${API_URL}/api/ticker/${markets}`)
        .then((res) => res.json())
        .then((json) => {
          if (!json.success) return
          const map: Record<string, TickerData> = {}
          json.data.forEach((t: TickerData) => { map[t.market] = t })
          setTickers(map)
        })
        .catch(() => {})
    }

    fetchTickers()
    const id = setInterval(fetchTickers, 5000)
    return () => clearInterval(id)
  }, [])

  return tickers
}
