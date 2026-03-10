# ChainSettle Setup Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

## Installation Steps

### 1. Install Dependencies

```bash
# Root dependencies
npm install

# Frontend dependencies
cd frontend
npm install

# Backend dependencies
cd ../backend
npm install

# Smart contracts dependencies
cd ../contracts
npm install
```

### 2. Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE chainsettle;
```

2. Update `backend/.env` with your database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=chainsettle
DB_USER=postgres
DB_PASSWORD=your_password
```

3. Run migrations:
```bash
cd backend
npm run migrate
```

### 3. Backend Configuration

1. Copy `backend/.env.example` to `backend/.env`
2. Update the following:
   - Database credentials
   - JWT_SECRET (use a strong random string)
   - Blockchain RPC URL (Polygon Mumbai or Ethereum Sepolia)
   - Private key for contract interactions

### 4. Smart Contracts Deployment

1. Copy `contracts/.env.example` to `contracts/.env`
2. Add your blockchain RPC URL and private key
3. Deploy contracts:
```bash
cd contracts
npm run deploy
```

4. Copy the deployed contract addresses to:
   - `backend/.env` (STOCK_TOKEN_ADDRESS, SETTLEMENT_ENGINE_ADDRESS, LIQUIDITY_POOL_ADDRESS)
   - `frontend/.env.local` (NEXT_PUBLIC_STOCK_TOKEN_ADDRESS, etc.)

### 5. Frontend Configuration

1. Copy `frontend/.env.local.example` to `frontend/.env.local`
2. Update API URL and contract addresses

### 6. Run the Application

**Development mode (runs both frontend and backend):**
```bash
# From root directory
npm run dev
```

**Or run separately:**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

### 7. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## Initial Setup (Admin)

1. Register a new account at `/auth/register`
2. Login and navigate to `/admin`
3. Create stocks using the "Create Stock" button
4. Start trading!

## Demo Flow

1. **Register Users**: Create 2+ user accounts
2. **Create Stocks**: Admin creates tokenized stocks
3. **Place Orders**: Users place BUY/SELL orders
4. **Watch Matching**: Orders automatically match
5. **Monitor Settlement**: View real-time settlement on `/settlement`
6. **View Analytics**: Check performance metrics on `/analytics`

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check database credentials in `backend/.env`
- Verify database exists: `psql -U postgres -l`

### Blockchain Issues
- Ensure you have testnet tokens (Mumbai MATIC or Sepolia ETH)
- Verify RPC URL is correct
- Check private key has sufficient balance

### Port Already in Use
- Change PORT in `backend/.env`
- Update NEXT_PUBLIC_API_URL in `frontend/.env.local`

## Production Deployment

1. Set `NODE_ENV=production` in backend `.env`
2. Build frontend: `cd frontend && npm run build`
3. Use a process manager like PM2 for backend
4. Set up reverse proxy (nginx) for production
5. Use environment-specific contract addresses
6. Enable HTTPS
7. Set up proper database backups

## Security Notes

- Never commit `.env` files
- Use strong JWT secrets in production
- Implement proper admin role checks
- Add rate limiting
- Enable CORS only for trusted domains
- Use secure password hashing (already implemented)
