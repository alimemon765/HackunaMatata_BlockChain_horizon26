import { ethers } from 'ethers';
import * as dotenv from 'dotenv';

dotenv.config();

const rpcUrl = process.env.BLOCKCHAIN_RPC_URL || '';
const privateKey = process.env.PRIVATE_KEY || '';

if (!rpcUrl || !privateKey) {
  console.warn('Blockchain configuration missing. Some features may not work.');
}

export const provider = rpcUrl ? new ethers.JsonRpcProvider(rpcUrl) : null;
export const wallet = provider && privateKey ? new ethers.Wallet(privateKey, provider) : null;

export const contractAddresses = {
  stockToken: process.env.STOCK_TOKEN_ADDRESS || '',
  settlementEngine: process.env.SETTLEMENT_ENGINE_ADDRESS || '',
  liquidityPool: process.env.LIQUIDITY_POOL_ADDRESS || '',
};
