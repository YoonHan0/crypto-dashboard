import { useState } from 'react'
import { Interval, TradeMessage, TickerMessage, OrderbookMessage } from '../../types'
import { useCandles } from '../../hooks/useCandles'
import CandleChart from './CandleChart'
import IntervalSelector from './IntervalSelector'
import PriceHeader from './PriceHeader'
import OrderbookPanel from '../Orderbook/OrderbookPanel'

interface Props {
  market: string
  lastTrade: TradeMessage | null
  lastTicker: TickerMessage | null
  lastOrderbook: OrderbookMessage | null
}

export default function ChartContainer({ market, lastTrade, lastTicker, lastOrderbook }: Props) {
  const [interval, setInterval] = useState<Interval>('1')
  const { candles, loading } = useCandles(market, interval)

  const currentPrice = lastTrade?.price ?? candles[candles.length - 1]?.close ?? 0

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <PriceHeader market={market} ticker={lastTicker} fallbackPrice={currentPrice} />
      <IntervalSelector selected={interval} onChange={setInterval} />
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 relative">
          {loading && (
            <div
              className="absolute inset-0 flex items-center justify-center z-10"
              style={{ backgroundColor: 'rgba(20,20,20,0.8)' }}
            >
              <span className="text-gray-400 text-sm animate-pulse">차트 로딩 중...</span>
            </div>
          )}
          <CandleChart candles={candles} interval={interval} lastTrade={lastTrade} />
        </div>
        <OrderbookPanel orderbook={lastOrderbook} currentPrice={currentPrice} />
      </div>
    </div>
  )
}
