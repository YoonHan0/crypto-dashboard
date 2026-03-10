import { useEffect, useRef } from 'react'
import {
  createChart,
  IChartApi,
  ISeriesApi,
  CandlestickData,
  HistogramData,
  Time,
} from 'lightweight-charts'
import { CandleData, TradeMessage, Interval } from '../../types'

interface Props {
  candles: CandleData[]
  interval: Interval
  lastTrade: TradeMessage | null
}

const INTERVAL_SECONDS: Record<Interval, number> = {
  '1': 60,
  '5': 300,
  '15': 900,
  '60': 3600,
  '240': 14400,
  'days': 86400,
}

export default function CandleChart({ candles, interval, lastTrade }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candleRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const volumeRef = useRef<ISeriesApi<'Histogram'> | null>(null)
  const lastCandleRef = useRef<CandlestickData | null>(null)
  const lastVolumeRef = useRef<HistogramData | null>(null)

  // Create chart once
  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
      layout: { background: { color: '#141414' }, textColor: '#9ca3af' },
      grid: {
        vertLines: { color: '#1f2937' },
        horzLines: { color: '#1f2937' },
      },
      crosshair: {
        vertLine: { color: '#4b5563', labelBackgroundColor: '#374151' },
        horzLine: { color: '#4b5563', labelBackgroundColor: '#374151' },
      },
      rightPriceScale: { borderColor: '#1f2937' },
      timeScale: { borderColor: '#1f2937', timeVisible: true, secondsVisible: false },
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
    })

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#ef5350',
      downColor: '#1976d2',
      borderUpColor: '#ef5350',
      borderDownColor: '#1976d2',
      wickUpColor: '#ef5350',
      wickDownColor: '#1976d2',
    })

    const volumeSeries = chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    })
    chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } })

    chartRef.current = chart
    candleRef.current = candleSeries
    volumeRef.current = volumeSeries

    const onResize = () => {
      if (containerRef.current) {
        chart.applyOptions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        })
      }
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      chart.remove()
      chartRef.current = null
      candleRef.current = null
      volumeRef.current = null
    }
  }, [])

  // Load candle data
  useEffect(() => {
    if (!candleRef.current || !volumeRef.current || candles.length === 0) return

    const cd: CandlestickData[] = candles.map((c) => ({
      time: c.time as Time,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }))
    const vd: HistogramData[] = candles.map((c) => ({
      time: c.time as Time,
      value: c.volume,
      color: c.close >= c.open ? 'rgba(239,83,80,0.4)' : 'rgba(25,118,210,0.4)',
    }))

    candleRef.current.setData(cd)
    volumeRef.current.setData(vd)
    lastCandleRef.current = cd[cd.length - 1]
    lastVolumeRef.current = vd[vd.length - 1]
    chartRef.current?.timeScale().scrollToRealTime()
  }, [candles])

  // Realtime update
  useEffect(() => {
    if (!lastTrade || !candleRef.current || !volumeRef.current || candles.length === 0) return

    const sec = INTERVAL_SECONDS[interval]
    const tradeSec = Math.floor(lastTrade.timestamp / 1000)
    const candleTime = Math.floor(tradeSec / sec) * sec
    const prev = lastCandleRef.current

    if (prev && (prev.time as number) === candleTime) {
      const updated: CandlestickData = {
        time: candleTime as Time,
        open: prev.open,
        high: Math.max(prev.high, lastTrade.price),
        low: Math.min(prev.low, lastTrade.price),
        close: lastTrade.price,
      }
      candleRef.current.update(updated)
      lastCandleRef.current = updated

      const prevVol = lastVolumeRef.current
      const updVol: HistogramData = {
        time: candleTime as Time,
        value: (prevVol?.value ?? 0) + lastTrade.volume,
        color: updated.close >= updated.open ? 'rgba(239,83,80,0.4)' : 'rgba(25,118,210,0.4)',
      }
      volumeRef.current.update(updVol)
      lastVolumeRef.current = updVol
    } else {
      const newC: CandlestickData = {
        time: candleTime as Time,
        open: lastTrade.price,
        high: lastTrade.price,
        low: lastTrade.price,
        close: lastTrade.price,
      }
      candleRef.current.update(newC)
      lastCandleRef.current = newC

      const newV: HistogramData = {
        time: candleTime as Time,
        value: lastTrade.volume,
        color: 'rgba(239,83,80,0.4)',
      }
      volumeRef.current.update(newV)
      lastVolumeRef.current = newV
    }
  }, [lastTrade])

  return <div ref={containerRef} className="w-full h-full" />
}
