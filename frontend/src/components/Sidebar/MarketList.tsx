import { MARKETS, TickerData } from '../../types'

interface MarketListProps {
  selectedMarket: string
  onSelectMarket: (market: string) => void
  tickers: Record<string, TickerData>
}

function formatPrice(price: number): string {
  if (price >= 100) return price.toLocaleString('ko-KR', { maximumFractionDigits: 0 })
  return price.toLocaleString('ko-KR', { maximumFractionDigits: 4 })
}

export default function MarketList({ selectedMarket, onSelectMarket, tickers }: MarketListProps) {
  return (
    <aside
      className="w-52 border-r border-gray-800 overflow-y-auto flex-shrink-0"
      style={{ backgroundColor: '#141414' }}
    >
      <div className="px-4 py-2.5 text-xs text-gray-500 font-semibold border-b border-gray-800 uppercase tracking-widest">
        원화 마켓
      </div>
      <ul>
        {MARKETS.map((market) => {
          const ticker = tickers[market.code]
          const isSelected = selectedMarket === market.code
          const changeRate = ticker?.changeRate ?? 0
          const isPositive = changeRate >= 0

          return (
            <li key={market.code}>
              <button
                onClick={() => onSelectMarket(market.code)}
                className={[
                  'w-full text-left px-4 py-3 flex flex-col gap-0.5 transition-colors border-l-2',
                  isSelected
                    ? 'bg-gray-800 border-yellow-400'
                    : 'border-transparent hover:bg-gray-900',
                ].join(' ')}
              >
                <div className="flex items-center justify-between">
                  <span className="text-white text-sm font-semibold">{market.symbol}</span>
                  <span className={`text-xs font-medium ${isPositive ? 'text-red-400' : 'text-blue-400'}`}>
                    {ticker ? `${isPositive ? '+' : ''}${(changeRate * 100).toFixed(2)}%` : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 text-xs">{market.name}</span>
                  <span className="text-gray-300 text-xs tabular-nums">
                    {ticker ? formatPrice(ticker.price) : '-'}
                  </span>
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
