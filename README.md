# ChainSettle

**Real-Time Blockchain Stock Settlement Platform**

ChainSettle demonstrates atomic Delivery vs Payment (DvP) for financial market trades, reducing settlement time from T+1 to near real-time (<1 minute).

## 🚀 Features

- **Atomic Settlement**: Smart contract-based DvP settlement
- **Tokenized Securities**: ERC20 tokens representing stocks
- **Real-Time Trading**: Order matching and instant settlement
- **Modern UI**: Animated fintech dashboard with blockchain visuals
- **Fraud Detection**: Automated suspicious activity monitoring
- **Analytics**: Real-time settlement metrics and performance tracking

## 🏗️ Architecture

```
Frontend (Next.js + React + TypeScript)
    ↓ REST API
Backend (Node.js + Express + TypeScript)
    ↓ Blockchain interaction
Smart Contracts (Solidity)
    ↓ Ledger
Blockchain Network (Polygon Mumbai)
```

## 🛠️ Technology Stack

- **Frontend**: Next.js, React, TypeScript, TailwindCSS, Framer Motion, Three.js, Ethers.js
- **Backend**: Node.js, Express.js, TypeScript, JWT, bcrypt
- **Database**: PostgreSQL
- **Blockchain**: Solidity, Hardhat, Polygon Mumbai

## 📦 Installation

1. Install dependencies:
```bash
npm install
cd frontend && npm install
cd ../backend && npm install
cd ../contracts && npm install
```

2. Set up PostgreSQL database and configure connection in `backend/.env`

3. Deploy smart contracts:
```bash
npm run deploy
```

4. Start development servers:
```bash
npm run dev
```

## 🔐 Environment Variables

Create `.env` files in `backend/` and `frontend/` directories with required configuration.

## 📄 License

MIT
