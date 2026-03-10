import { Router, Request, Response } from 'express'
import axios from 'axios'
import { UpbitCandle, CandleData } from '../types'

const router = Router()

const UNIT_MAP: Record<string, string> = {
  '1': 'minutes/1',
  '5': 'minutes/5',
  '15': 'minutes/15',
  '60': 'minutes/60',
  '240': 'minutes/240',
  'days': 'days',
}

router.get('/:market/:unit', async (req: Request, res: Response) => {
  const { market, unit } = req.params
  const upbitUnit = UNIT_MAP[unit] || 'minutes/1'

  try {
    const response = await axios.get<UpbitCandle[]>(
      `https://api.upbit.com/v1/candles/${upbitUnit}`,
      {
        params: { market: market.toUpperCase(), count: 200 },
        headers: { accept: 'application/json' },
        timeout: 10000,
      }
    )

    const candles: CandleData[] = response.data
      .map((c) => ({
        time: Math.floor(new Date(c.candle_date_time_utc).getTime() / 1000),
        open: c.opening_price,
        high: c.high_price,
        low: c.low_price,
        close: c.trade_price,
        volume: c.candle_acc_trade_volume,
      }))
      .reverse()

    res.json({ success: true, data: candles })
  } catch (error: any) {
    console.error('Candle fetch error:', error.message)
    res.status(500).json({ success: false, message: 'Failed to fetch candle data' })
  }
})

export default router
