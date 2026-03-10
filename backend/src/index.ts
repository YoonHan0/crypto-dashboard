import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import candlesRouter from './routes/candles'
import tickerRouter from './routes/ticker'
import { startUpbitWebSocket } from './services/upbitWebSocket'
import { startClientWebSocketServer } from './services/clientWebSocket'

const app = express()
const PORT = parseInt(process.env.PORT || '4000')
const WS_PORT = parseInt(process.env.WS_PORT || '4001')
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

app.use(cors({
  origin: [FRONTEND_URL, 'http://localhost:5173'],
  methods: ['GET', 'POST'],
}))
app.use(express.json())

app.use('/api/candles', candlesRouter)
app.use('/api/ticker', tickerRouter)

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`[API] Running on http://localhost:${PORT}`)
})

startUpbitWebSocket()
startClientWebSocketServer(WS_PORT)
