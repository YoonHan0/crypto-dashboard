export interface UpbitCandle {
  market: string
  candle_date_time_utc: string
  opening_price: number
  high_price: number
  low_price: number
  trade_price: number
  timestamp: number
  candle_acc_trade_volume: number
}

export interface CandleData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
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

export interface OrderbookMessage {
  type: 'orderbook'
  market: string
  asks: { price: number; size: number }[]
  bids: { price: number; size: number }[]
}

export interface ClientSubscribeMessage {
  type: 'subscribe'
  markets: string[]
}
