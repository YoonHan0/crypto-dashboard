import { useState, useEffect } from 'react'
import { CandleData, Interval } from '../types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export function useCandles(market: string, interval: Interval) {
  const [candles, setCandles] = useState<CandleData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    setCandles([])

    fetch(`${API_URL}/api/candles/${market}/${interval}`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return
        if (json.success) {
          setCandles(json.data)
        } else {
          setError(json.message)
        }
        setLoading(false)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err.message)
        setLoading(false)
      })

    return () => { cancelled = true }
  }, [market, interval])

  return { candles, loading, error }
}
