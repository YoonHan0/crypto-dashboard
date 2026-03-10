import { useState, useEffect, useRef } from 'react'
import { WsMessage, TradeMessage, TickerMessage, OrderbookMessage } from '../types'

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:4001'

interface RealtimeData {
  lastTrade: TradeMessage | null
  lastTicker: TickerMessage | null
  lastOrderbook: OrderbookMessage | null
  connected: boolean
}

export function useRealtimeTrade(market: string): RealtimeData {
  const [lastTrade, setLastTrade] = useState<TradeMessage | null>(null)
  const [lastTicker, setLastTicker] = useState<TickerMessage | null>(null)
  const [lastOrderbook, setLastOrderbook] = useState<OrderbookMessage | null>(null)
  const [connected, setConnected] = useState(false)

  const wsRef = useRef<WebSocket | null>(null)
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const marketRef = useRef(market)
  const activeRef = useRef(true)

  marketRef.current = market

  useEffect(() => {
    activeRef.current = true

    function connect() {
      if (!activeRef.current) return

      const ws = new WebSocket(WS_URL)
      wsRef.current = ws

      ws.onopen = () => {
        if (!activeRef.current) return
        setConnected(true)
        ws.send(JSON.stringify({ type: 'subscribe', markets: [marketRef.current] }))
      }

      ws.onmessage = (event) => {
        if (!activeRef.current) return
        try {
          const msg: WsMessage = JSON.parse(event.data)
          if (msg.market !== marketRef.current) return
          if (msg.type === 'trade') setLastTrade(msg as TradeMessage)
          else if (msg.type === 'ticker') setLastTicker(msg as TickerMessage)
          else if (msg.type === 'orderbook') setLastOrderbook(msg as OrderbookMessage)
        } catch (_) {}
      }

      ws.onclose = () => {
        if (!activeRef.current) return
        setConnected(false)
        reconnectRef.current = setTimeout(connect, 3000)
      }

      ws.onerror = () => { ws.close() }
    }

    connect()

    return () => {
      activeRef.current = false
      if (reconnectRef.current) clearTimeout(reconnectRef.current)
      wsRef.current?.close()
    }
  }, [])

  // Re-subscribe on market change
  useEffect(() => {
    setLastTrade(null)
    setLastTicker(null)
    setLastOrderbook(null)
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'subscribe', markets: [market] }))
    }
  }, [market])

  return { lastTrade, lastTicker, lastOrderbook, connected }
}
