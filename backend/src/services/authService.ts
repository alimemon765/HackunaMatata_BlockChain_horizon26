import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/database';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const generateToken = (userId: number): string => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

export const createUser = async (name: string, email: string, password: string) => {
  const passwordHash = await hashPassword(password);
  const result = await pool.query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
    [name, email, passwordHash]
  );
  
  // Create wallet for user
  await pool.query(
    'INSERT INTO wallets (user_id, cash_balance) VALUES ($1, $2)',
    [result.rows[0].id, 10000.00] // Starting balance
  );
  
  return result.rows[0];
};

export const getUserByEmail = async (email: string) => {
  const result = await pool.query(
    'SELECT id, name, email, password_hash, wallet_address, kyc_status FROM users WHERE email = $1',
    [email]
  );
  return result.rows[0];
};

export const getUserById = async (id: number) => {
  const result = await pool.query(
    'SELECT id, name, email, wallet_address, kyc_status, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0];
};
