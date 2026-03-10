import { OrderbookMessage } from '../../types'

interface Props {
  orderbook: OrderbookMessage | null
  currentPrice: number
}

function fmt(price: number) {
  if (price >= 100) return price.toLocaleString('ko-KR', { maximumFractionDigits: 0 })
  return price.toLocaleString('ko-KR', { maximumFractionDigits: 4 })
}

function fmtSize(size: number) {
  return size >= 1 ? size.toFixed(3) : size.toFixed(5)
}

export default function OrderbookPanel({ orderbook, currentPrice }: Props) {
  const asks = (orderbook?.asks ?? []).slice(0, 8)
  const bids = (orderbook?.bids ?? []).slice(0, 8)
  const maxSize = Math.max(...asks.map((a) => a.size), ...bids.map((b) => b.size), 0.0001)

  return (
    <div
      className="w-48 flex-shrink-0 border-l border-gray-800 flex flex-col text-xs"
      style={{ backgroundColor: '#141414' }}
    >
      <div className="px-3 py-2 text-gray-500 font-semibold border-b border-gray-800 text-center uppercase tracking-widest">
        호가
      </div>

      {/* Asks - reversed so lowest is near center */}
      <div className="flex-1 flex flex-col justify-end overflow-hidden">
        {[...asks].reverse().map((ask, i) => (
          <div key={i} className="relative flex items-center justify-between px-2 py-0.5 hover:bg-gray-900">
            <div
              className="absolute right-0 top-0 bottom-0"
              style={{ width: `${(ask.size / maxSize) * 100}%`, backgroundColor: 'rgba(25,118,210,0.2)' }}
            />
            <span className="text-blue-400 z-10 tabular-nums">{fmt(ask.price)}</span>
            <span className="text-gray-400 z-10 tabular-nums">{fmtSize(ask.size)}</span>
          </div>
        ))}
      </div>

      {/* Current price */}
      <div className="px-2 py-1.5 bg-gray-800 text-center font-bold text-white tabular-nums border-y border-gray-700">
        {fmt(currentPrice)}
      </div>

      {/* Bids */}
      <div className="flex-1 overflow-hidden">
        {bids.map((bid, i) => (
          <div key={i} className="relative flex items-center justify-between px-2 py-0.5 hover:bg-gray-900">
            <div
              className="absolute right-0 top-0 bottom-0"
              style={{ width: `${(bid.size / maxSize) * 100}%`, backgroundColor: 'rgba(239,83,80,0.2)' }}
            />
            <span className="text-red-400 z-10 tabular-nums">{fmt(bid.price)}</span>
            <span className="text-gray-400 z-10 tabular-nums">{fmtSize(bid.size)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
