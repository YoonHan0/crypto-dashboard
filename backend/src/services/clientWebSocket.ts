import WebSocket, { WebSocketServer } from 'ws'
import { upbitEmitter } from './upbitWebSocket'

interface ClientInfo {
  ws: WebSocket
  markets: Set<string>
}

const clients = new Map<WebSocket, ClientInfo>()

export function startClientWebSocketServer(port: number) {
  const wss = new WebSocketServer({ port })
  console.log(`[Client WS] Server started on port ${port}`)

  wss.on('connection', (ws: WebSocket) => {
    const info: ClientInfo = { ws, markets: new Set() }
    clients.set(ws, info)
    console.log('[Client WS] Client connected. Total:', clients.size)

    ws.on('message', (data: Buffer | string) => {
      try {
        const text = Buffer.isBuffer(data) ? data.toString('utf-8') : String(data)
        const msg = JSON.parse(text)
        if (msg.type === 'subscribe' && Array.isArray(msg.markets)) {
          info.markets = new Set(msg.markets.map((m: string) => m.toUpperCase()))
          console.log('[Client WS] Subscribed to:', [...info.markets].join(', '))
        }
      } catch (_) {}
    })

    ws.on('close', () => {
      clients.delete(ws)
    })

    ws.on('error', () => {
      clients.delete(ws)
    })
  })

  function broadcast(market: string, payload: object) {
    const msg = JSON.stringify(payload)
    clients.forEach((info) => {
      if (info.markets.has(market) && info.ws.readyState === WebSocket.OPEN) {
        info.ws.send(msg)
      }
    })
  }

  upbitEmitter.on('trade', (data) => broadcast(data.market, data))
  upbitEmitter.on('ticker', (data) => broadcast(data.market, data))
  upbitEmitter.on('orderbook', (data) => broadcast(data.market, data))

  return wss
}
