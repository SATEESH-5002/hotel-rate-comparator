# Hotel Rate Comparator (TypeScript + React + Temporal)

A full-stack assessment implementation matching the supplied brief:
- React + TypeScript search form (city, check-in, check-out)
- Express API: `POST /api/search-hotels`
- Two mock supplier endpoints with delay, timeout, empty, error and retry scenarios
- Temporal workflow calls suppliers concurrently, retries transient failures, tolerates one supplier failing, and picks the cheapest result (Supplier A wins ties)
- Basic unit tests for price comparison

## Requirements
- Node.js 20+ (tested design targets Node 20+; Node 24 is fine)
- Docker Desktop (for Temporal)
- npm

## Setup

### 1. Start Temporal
From the project root:
```bash
docker compose up -d
```
Temporal UI: http://localhost:8080

### 2. Install dependencies
Open two terminals:
```bash
cd backend
npm install
```
```bash
cd frontend
npm install
```

### 3. Run backend API
Terminal 1:
```bash
cd backend
npm run dev
```

### 4. Run Temporal worker
Terminal 2:
```bash
cd backend
npm run worker
```

### 5. Run frontend
Terminal 3:
```bash
cd frontend
npm run dev
```
Open http://localhost:5173

## Test
```bash
cd backend
npm test
```

## API
`POST http://localhost:5000/api/search-hotels`
```json
{
  "city": "Silchar",
  "checkIn": "2026-12-10",
  "checkOut": "2026-12-12"
}
```

Optional `scenario` values for demonstration:
- `normal` (default)
- `a-error` (Supplier A fails; B should be used)
- `b-error`
- `both-error`
- `a-empty`
- `b-empty`
- `both-empty`
- `a-delay` (Supplier A takes 3 seconds)
- `a-slow` (Supplier A takes longer than the 5-second activity timeout)
- `a-retry` (Supplier A fails twice, then succeeds)

## Notes / assumptions
- Supplier APIs are mock endpoints hosted by the Express server.
- Hotel prices are mock nightly rates in INR.
- A supplier timeout is bounded by the Temporal activity timeout. If one supplier cannot provide a result, the other supplier's result can still be returned.
- Temporal is required for the workflow path; the API returns a clear error if Temporal is unavailable.
- This is an assessment/demo implementation, not a production hotel inventory integration.
