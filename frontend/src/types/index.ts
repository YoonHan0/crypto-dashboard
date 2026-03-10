export interface Market {
  code: string
  name: string
  symbol: string
}

export interface CandleData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface TickerData {
  market: string
  price: number
  changeRate: number
  changePrice: number
  volume24h: number
  high24h: number
  low24h: number
}

export interface TradeMessage {
  type: 'trade'
  market: string
  price: number
  volume: number
  timestamp: number
  ask_bid: 'ASK' | 'BID'
}

export interface TickerMessage {
  type: 'ticker'
  market: string
  trade_price: number
  signed_change_rate: number
  signed_change_price: number
  acc_trade_price_24h: number
}

export interface OrderbookEntry {
  price: number
  size: number
}

export interface OrderbookMessage {
  type: 'orderbook'
  market: string
  asks: OrderbookEntry[]
  bids: OrderbookEntry[]
}

export type WsMessage = TradeMessage | TickerMessage | OrderbookMessage

export type Interval = '1' | '5' | '15' | '60' | '240' | 'days'

export const MARKETS: Market[] = [
  { code: 'KRW-BTC', name: '비트코인', symbol: 'BTC' },
  { code: 'KRW-ETH', name: '이더리움', symbol: 'ETH' },
  { code: 'KRW-XRP', name: '리플', symbol: 'XRP' },
  { code: 'KRW-SOL', name: '솔라나', symbol: 'SOL' },
  { code: 'KRW-ADA', name: '에이다', symbol: 'ADA' },
  { code: 'KRW-DOGE', name: '도지코인', symbol: 'DOGE' },
]

export const INTERVALS: { label: string; value: Interval }[] = [
  { label: '1분', value: '1' },
  { label: '5분', value: '5' },
  { label: '15분', value: '15' },
  { label: '1시간', value: '60' },
  { label: '4시간', value: '240' },
  { label: '일봉', value: 'days' },
]
