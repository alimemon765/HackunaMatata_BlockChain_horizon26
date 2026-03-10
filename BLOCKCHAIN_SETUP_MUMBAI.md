## Polygon Mumbai Blockchain Setup Guide

This guide walks you through configuring and deploying the ChainSettle smart contracts to **Polygon Mumbai**, and wiring them into the backend and frontend.

---

## 1. Prerequisites

- Node.js and npm installed
- Project dependencies installed:
  - From project root:
    - `cd backend && npm install`
    - `cd ../frontend && npm install`
    - `cd ../contracts && npm install`
- PostgreSQL and the app already working locally (you can log in and use the UI)

---

## 2. Create a Test Wallet and Get Test MATIC

1. **Create a test wallet**
   - Use a wallet like MetaMask.
   - Create a new account dedicated to testing.

2. **Add Polygon Mumbai network (if needed)**
   - In MetaMask, add the **Polygon Mumbai** test network (MetaMask may suggest it automatically).

3. **Get test MATIC**
   - Search for "Polygon Mumbai faucet" in your browser.
   - Use a faucet to send a small amount of **MATIC** to your test wallet address.
   - Confirm the MATIC balance appears in MetaMask on the Mumbai network.

---

## 3. Get an RPC URL (Alchemy / Infura)

1. Sign up for a free account on:
   - [Alchemy](https://www.alchemy.com/) or
   - [Infura](https://infura.io/)

2. Create a new **app/project** for the **Polygon Mumbai** network.

3. Copy the **HTTPS RPC URL**, which looks like:
   - `https://polygon-mumbai.g.alchemy.com/v2/YOUR_API_KEY`
   - or a similar URL from Infura.

---

## 4. Configure `contracts/.env`

1. Open the file: `contracts/.env`
2. Set the following values (replace with your own):

```env
MUMBAI_RPC_URL=https://polygon-mumbai.g.alchemy.com/v2/YOUR_API_KEY
PRIVATE_KEY=0xyour_test_wallet_private_key_here
```

Notes:
- Use **only** a test wallet private key.
- Never share this file or commit it to git.

---

## 5. Deploy the Smart Contracts

1. Open a terminal in the project root:

```bash
cd contracts
npm run deploy
```

2. Wait for Hardhat to:
   - Compile the contracts
   - Deploy them to Polygon Mumbai

3. At the end of the script, copy the deployed contract addresses, for example:
   - `StockToken` deployed to: `0x...`
   - `SettlementEngine` deployed to: `0x...`
   - `LiquidityPool` deployed to: `0x...`

Keep these three addresses ready for the next steps.

---

## 6. Update Backend Environment (`backend/.env`)

1. Open `backend/.env`
2. Add or update these lines with your deployed addresses:

```env
STOCK_TOKEN_ADDRESS=0xStockTokenAddressHere
SETTLEMENT_ENGINE_ADDRESS=0xSettlementEngineAddressHere
LIQUIDITY_POOL_ADDRESS=0xLiquidityPoolAddressHere
```

3. Save the file.

---

## 7. Update Frontend Environment (`frontend/.env.local`)

1. Open `frontend/.env.local`
2. Add or update these lines:

```env
NEXT_PUBLIC_STOCK_TOKEN_ADDRESS=0xStockTokenAddressHere
NEXT_PUBLIC_SETTLEMENT_ENGINE_ADDRESS=0xSettlementEngineAddressHere
NEXT_PUBLIC_LIQUIDITY_POOL_ADDRESS=0xLiquidityPoolAddressHere
NEXT_PUBLIC_NETWORK=polygon-mumbai
```

3. Save the file.

---

## 8. Restart Backend and Frontend

Restart both servers so they pick up the new environment variables.

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

---

## 9. Verify End-to-End Functionality

1. **Backend health check**
   - Open `http://localhost:5000/health` in your browser
   - You should see a JSON `{ "status": "ok", ... }`

2. **Frontend**
   - Open `http://localhost:3000`
   - Log in or register a user.

3. **Admin actions**
   - Navigate to `http://localhost:3000/admin`
   - Create one or more stocks (you may optionally use the deployed token addresses in the "Contract Address" field).

4. **Trading and settlement**
   - Use `/trading` to place buy/sell orders as two different users.
   - Check `/dashboard` and `/settlement` to see trades and settlements.

If any step fails (deploy error, RPC issue, invalid address, etc.), capture the **full error message** from the terminal or browser and use it to debug further.

---

## 10. Safety Notes

- Never reuse a mainnet wallet or private key here.
- Keep all `.env` files out of version control.
- For production, you would repeat similar steps with a production network and stronger security practices.

