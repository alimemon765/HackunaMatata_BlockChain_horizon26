# ChainSettle Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..

# Install backend dependencies
cd backend && npm install && cd ..

# Install contract dependencies
cd contracts && npm install && cd ..
```

### Step 2: Set Up Database

1. Create PostgreSQL database:
```bash
createdb chainsettle
```

2. Copy environment file:
```bash
cp backend/.env.example backend/.env
```

3. Update `backend/.env` with your database credentials

4. Run migrations:
```bash
cd backend
npm run migrate
```

### Step 3: Configure Backend

Edit `backend/.env`:
- Set `JWT_SECRET` to a random string
- Add blockchain RPC URL (optional for demo)
- Set database credentials

### Step 4: Deploy Contracts (Optional)

If you want blockchain features:

1. Copy `contracts/.env.example` to `contracts/.env`
2. Add your RPC URL and private key
3. Deploy:
```bash
cd contracts
npm run deploy
```
4. Copy contract addresses to `backend/.env` and `frontend/.env.local`

### Step 5: Run the Application

**Option A: Run both together**
```bash
npm run dev
```

**Option B: Run separately**

Terminal 1:
```bash
cd backend
npm run dev
```

Terminal 2:
```bash
cd frontend
npm run dev
```

### Step 6: Access the App

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## 🎯 Demo Flow

1. **Register** at `/auth/register`
2. **Login** at `/auth/login`
3. **Go to Admin** (`/admin`) and create a stock
4. **Go to Trading** (`/trading`) and place orders
5. **Watch Settlement** (`/settlement`) for real-time updates
6. **Check Analytics** (`/analytics`) for metrics

## 📝 Notes

- The app works **without blockchain** for basic demo (order matching, UI)
- Blockchain features require deployed contracts
- Default starting balance: $10,000 per user
- Admin can create stocks without blockchain initially

## 🐛 Troubleshooting

**Database connection error?**
- Check PostgreSQL is running: `pg_isready`
- Verify credentials in `backend/.env`

**Port already in use?**
- Change `PORT` in `backend/.env`
- Update `NEXT_PUBLIC_API_URL` in `frontend/.env.local`

**Module not found?**
- Run `npm install` in each directory
- Delete `node_modules` and reinstall if needed

## 🎉 You're Ready!

The platform is now running. Start trading and see atomic settlement in action!
