import { MARKETS, TickerMessage } from '../../types'

interface PriceHeaderProps {
  market: string
  ticker: TickerMessage | null
  fallbackPrice: number
}

function formatPrice(price: number): string {
  return price.toLocaleString('ko-KR', { maximumFractionDigits: 0 })
}

function formatVolume(vol: number): string {
  if (vol >= 1_000_000_000_000) return `${(vol / 1_000_000_000_000).toFixed(2)}조`
  if (vol >= 100_000_000) return `${(vol / 100_000_000).toFixed(0)}억`
  return vol.toLocaleString('ko-KR')
}

export default function PriceHeader({ market, ticker, fallbackPrice }: PriceHeaderProps) {
  const info = MARKETS.find((m) => m.code === market)
  const price = ticker?.trade_price ?? fallbackPrice
  const changeRate = ticker?.signed_change_rate ?? 0
  const changePrice = ticker?.signed_change_price ?? 0
  const volume = ticker?.acc_trade_price_24h ?? 0
  const isPositive = changeRate >= 0

  return (
    <div className="flex items-center gap-6 px-5 py-3 border-b border-gray-800 flex-shrink-0">
      <div>
        <div className="text-xs text-gray-500 mb-0.5">{info?.name ?? market}</div>
        <div className="text-2xl font-bold text-white tabular-nums">
          ₩{formatPrice(price)}
        </div>
      </div>
      <div className={`text-sm font-semibold ${isPositive ? 'text-red-400' : 'text-blue-400'}`}>
        <div>{isPositive ? '+' : ''}{(changeRate * 100).toFixed(2)}%</div>
        <div className="text-xs font-normal mt-0.5">
          {isPositive ? '+' : ''}{formatPrice(changePrice)}
        </div>
      </div>
      <div className="text-sm text-gray-400 border-l border-gray-700 pl-6">
        <div className="text-xs text-gray-600 mb-0.5">24시간 거래대금</div>
        <div className="tabular-nums">{formatVolume(volume)}</div>
      </div>
    </div>
  )
}
