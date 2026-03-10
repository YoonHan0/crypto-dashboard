import { useState } from 'react'
import Header from './components/Layout/Header'
import MarketList from './components/Sidebar/MarketList'
import ChartContainer from './components/Chart/ChartContainer'
import { useRealtimeTrade } from './hooks/useRealtimeTrade'
import { useTicker } from './hooks/useTicker'

export default function App() {
  const [selectedMarket, setSelectedMarket] = useState('KRW-BTC')
  const { lastTrade, lastTicker, lastOrderbook, connected } = useRealtimeTrade(selectedMarket)
  const tickers = useTicker()

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ backgroundColor: '#0f0f0f' }}>
      <Header connected={connected} />
      <div className="flex flex-1 overflow-hidden">
        <MarketList
          selectedMarket={selectedMarket}
          onSelectMarket={setSelectedMarket}
          tickers={tickers}
        />
        <ChartContainer
          market={selectedMarket}
          lastTrade={lastTrade}
          lastTicker={lastTicker}
          lastOrderbook={lastOrderbook}
        />
      </div>
    </div>
  )
}
