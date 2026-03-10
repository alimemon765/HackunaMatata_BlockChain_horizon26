import { Client } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

async function createDatabase() {
  // Connect to default 'postgres' database to create our database
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: 'postgres', // Connect to default database
  });

  try {
    await client.connect();
    console.log('✓ Connected to PostgreSQL');

    const dbName = process.env.DB_NAME || 'chainsettle';
    
    // Check if database exists
    const checkResult = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    );

    if (checkResult.rows.length > 0) {
      console.log(`✓ Database '${dbName}' already exists`);
    } else {
      // Create database
      await client.query(`CREATE DATABASE ${dbName}`);
      console.log(`✓ Database '${dbName}' created successfully`);
    }

    await client.end();
    return true;
  } catch (error: any) {
    console.error('Error creating database:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Make sure PostgreSQL is running');
    console.error('2. Check DB_HOST, DB_PORT, DB_USER in backend/.env');
    console.error('3. Update DB_PASSWORD if your PostgreSQL requires a password');
    console.error('4. Make sure the user has permission to create databases');
    await client.end();
    return false;
  }
}

createDatabase().then((success) => {
  process.exit(success ? 0 : 1);
});
