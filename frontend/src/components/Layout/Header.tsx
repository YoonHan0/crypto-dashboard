import { useState, useEffect } from 'react'
import { TrendingUp, Wifi, WifiOff } from 'lucide-react'

interface HeaderProps {
  connected: boolean
}

export default function Header({ connected }: HeaderProps) {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header
      className="flex items-center justify-between px-6 py-3 border-b border-gray-800 flex-shrink-0"
      style={{ backgroundColor: '#141414' }}
    >
      <div className="flex items-center gap-2">
        <TrendingUp className="text-yellow-400" size={22} />
        <span className="text-white font-bold text-lg tracking-tight">Crypto Dashboard</span>
      </div>
      <div className="flex items-center gap-4 text-sm text-gray-400">
        <div className="flex items-center gap-1.5">
          {connected
            ? <Wifi size={14} className="text-green-400" />
            : <WifiOff size={14} className="text-red-400" />}
          <span className={connected ? 'text-green-400' : 'text-red-400'}>
            {connected ? '실시간 연결됨' : '연결 중...'}
          </span>
        </div>
        <span>{time.toLocaleTimeString('ko-KR')}</span>
      </div>
    </header>
  )
}
