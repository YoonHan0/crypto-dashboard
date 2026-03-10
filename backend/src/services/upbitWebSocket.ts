import WebSocket from 'ws'
import { EventEmitter } from 'events'
import { TradeMessage, TickerMessage, OrderbookMessage } from '../types'

export const upbitEmitter = new EventEmitter()

const UPBIT_WS_URL = 'wss://api.upbit.com/websocket/v1'
const MARKETS = ['KRW-BTC', 'KRW-ETH', 'KRW-XRP', 'KRW-SOL', 'KRW-ADA', 'KRW-DOGE']

let ws: WebSocket | null = null
let reconnectTimer: ReturnType<typeof setTimeout> | null = null
let pingTimer: ReturnType<typeof setInterval> | null = null
let msgCount = 0

function clearTimers() {
  if (pingTimer) { clearInterval(pingTimer); pingTimer = null }
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null }
}

function buildSubscribeMsg(): string {
  return JSON.stringify([
    { ticket: `cd-${Date.now()}` },
    { type: 'trade', codes: MARKETS, isOnlyRealtime: true },
    { type: 'ticker', codes: MARKETS, isOnlyRealtime: true },
    { type: 'orderbook', codes: MARKETS },
    { format: 'SIMPLE' },
  ])
}

function connect() {
  clearTimers()
  if (ws) { ws.terminate(); ws = null }

  msgCount = 0
  console.log('[Upbit WS] Connecting...')

  ws = new WebSocket(UPBIT_WS_URL, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
      'Origin': 'https://upbit.com',
    },
    handshakeTimeout: 10000,
  })

  ws.on('open', () => {
    console.log('[Upbit WS] Connected')
    ws?.send(buildSubscribeMsg())

    // Send ping every 30s to keep connection alive
    pingTimer = setInterval(() => {
      if (ws?.readyState === WebSocket.OPEN) {
        ws.ping()
      }
    }, 30000)
  })

  ws.on('pong', () => {
    // connection is alive
  })

  ws.on('ping', (data: Buffer) => {
    ws?.pong(data)
  })

  ws.on('message', (raw: Buffer | string) => {
    try {
      const text = Buffer.isBuffer(raw) ? raw.toString('utf-8') : String(raw)

      // Upbit sends plain "PONG" string as keepalive
      if (text === 'PONG') return

      const p = JSON.parse(text)

      msgCount++
      if (msgCount <= 5) {
        console.log(`[Upbit WS] msg #${msgCount}:`, text.slice(0, 100))
      }

      // SIMPLE format: ty=type, cd=code, tp=trade_price, tv=trade_volume
      // tms=timestamp, ab=ask_bid, scr=signed_change_rate, scp=signed_change_price
      // atp24h=acc_trade_price_24h, obu=orderbook_units, ap=ask_price, bp=bid_price
      const msgType = p.ty ?? p.type
      if (!msgType) return

      if (msgType === 'trade') {
        const msg: TradeMessage = {
          type: 'trade',
          market: p.cd ?? p.code,
          price: p.tp ?? p.trade_price,
          volume: p.tv ?? p.trade_volume,
          timestamp: p.tms ?? p.timestamp,
          ask_bid: p.ab ?? p.ask_bid,
        }
        upbitEmitter.emit('trade', msg)

      } else if (msgType === 'ticker') {
        const msg: TickerMessage = {
          type: 'ticker',
          market: p.cd ?? p.code,
          trade_price: p.tp ?? p.trade_price,
          signed_change_rate: p.scr ?? p.signed_change_rate,
          signed_change_price: p.scp ?? p.signed_change_price,
          acc_trade_price_24h: p.atp24h ?? p.acc_trade_price_24h,
        }
        upbitEmitter.emit('ticker', msg)

      } else if (msgType === 'orderbook') {
        const units: any[] = p.obu ?? p.orderbook_units ?? []
        const msg: OrderbookMessage = {
          type: 'orderbook',
          market: p.cd ?? p.code,
          asks: units.map((u: any) => ({ price: u.ap ?? u.ask_price, size: u.as ?? u.ask_size })),
          bids: units.map((u: any) => ({ price: u.bp ?? u.bid_price, size: u.bs ?? u.bid_size })),
        }
        upbitEmitter.emit('orderbook', msg)
      }
    } catch (_) {
      // non-JSON like "PONG" is fine
    }
  })

  ws.on('error', (err: Error) => {
    console.error('[Upbit WS] Error:', err.message)
  })

  ws.on('close', (code: number, reason: Buffer) => {
    clearTimers()
    console.log(`[Upbit WS] Disconnected. code=${code} reason="${reason?.toString()}". Reconnecting in 3s...`)
    reconnectTimer = setTimeout(connect, 3000)
  })
}

export function startUpbitWebSocket() {
  connect()
}

export function stopUpbitWebSocket() {
  clearTimers()
  if (ws) ws.terminate()
}
