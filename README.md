# Crypto Dashboard

업비트 API 기반 실시간 가상자산 차트 대시보드

## 요구사항

- **Node.js v16 이상**
- npm v8 이상

## 로컬 실행

```bash
# 1. 전체 패키지 설치
npm run install:all

# 2. 환경변수 설정
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. 실행 (프론트+백엔드 동시)
npm run dev
```

- 프론트엔드: http://localhost:5173
- 백엔드 API: http://localhost:4000
- 백엔드 WS: ws://localhost:4001

## 배포

### 백엔드 → Railway
Railway 환경변수:
- `PORT` = 4000
- `WS_PORT` = 4001  
- `FRONTEND_URL` = Vercel 배포 URL

### 프론트엔드 → Vercel
- Root Directory: `frontend`
- Vercel 환경변수:
  - `VITE_API_URL` = https://your-app.railway.app
  - `VITE_WS_URL` = wss://your-app.railway.app:4001

## 기술 스택

| | 기술 |
|---|---|
| Frontend | React 18 + TypeScript + Vite 4 |
| 차트 | TradingView Lightweight Charts |
| Backend | Node.js + Express + TypeScript |
| 실시간 | WebSocket |
