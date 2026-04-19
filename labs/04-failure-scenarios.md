# Failure Scenarios

## 1. FE gọi sai API
`frontend/.env.frontend`
`VITE_API_BASE_URL=http://localhost:9999`

## 2. Backend bind sai host
`backend/.env.backend`
`HOST=127.0.0.1`

## 3. CORS sai
`backend/.env.backend`
`CORS_ORIGIN=http://localhost:9999`

## 4. Upload path sai
`backend/.env.backend`
`UPLOAD_DIR=/invalid/uploads`

## 5. DB host sai
`backend/.env.backend`
`DATABASE_URL=postgresql://taskops:taskops123@localhost:5432/taskops`
