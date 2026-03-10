import { Router, Request, Response } from 'express'
import axios from 'axios'

const router = Router()

router.get('/:markets', async (req: Request, res: Response) => {
  const { markets } = req.params

  try {
    const response = await axios.get(
      'https://api.upbit.com/v1/ticker',
      {
        params: { markets: markets.toUpperCase() },
        headers: { accept: 'application/json' },
        timeout: 10000,
      }
    )

    const data = response.data.map((t: any) => ({
      market: t.market,
      price: t.trade_price,
      changeRate: t.signed_change_rate,
      changePrice: t.signed_change_price,
      volume24h: t.acc_trade_price_24h,
      high24h: t.high_price,
      low24h: t.low_price,
    }))

    res.json({ success: true, data })
  } catch (error: any) {
    console.error('Ticker fetch error:', error.message)
    res.status(500).json({ success: false, message: 'Failed to fetch ticker' })
  }
})

export default router
