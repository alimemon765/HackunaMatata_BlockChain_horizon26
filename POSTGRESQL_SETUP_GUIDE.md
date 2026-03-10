# PostgreSQL Setup Guide for ChainSettle

## Quick Setup Steps

### Step 1: Install PostgreSQL

1. **Download PostgreSQL:**
   - Visit: https://www.postgresql.org/download/windows/
   - Download the Windows installer
   - Run the installer

2. **During Installation:**
   - Remember the password you set for the `postgres` user!
   - Default port: 5432 (keep this)
   - Install pgAdmin (comes with installer)

3. **After Installation:**
   - PostgreSQL service should start automatically
   - pgAdmin should be available

### Step 2: Create Database Using pgAdmin

1. **Open pgAdmin** (from Start Menu)

2. **Connect to Server:**
   - In the left panel, you'll see a server entry (usually named "PostgreSQL" or "PostgreSQL 15" or similar)
   - **Right-click on that server** → Select "Connect Server"
   - Enter the password you set during installation (for the `postgres` user)
   - Click "Save Password" if prompted
   - **Note:** This is your local PostgreSQL server running on `localhost:5432`

3. **Create Database:**
   - Right-click on "Databases" in the left panel
   - Select "Create" → "Database"
   - Name: `chainsettle`
   - Click "Save"

### Step 3: Update Backend Configuration

1. **Edit `backend/.env` file**

2. **Update database password:**
   ```
   DB_PASSWORD=your_postgres_password_here
   ```
   (Replace with the password you set during PostgreSQL installation)

3. **Verify other settings:**
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=chainsettle
   DB_USER=postgres
   ```

### Step 4: Run Migrations

```bash
cd backend
npm run migrate
```

You should see:
```
✓ Executed: CREATE TABLE IF NOT EXISTS users ...
✓ Executed: CREATE TABLE IF NOT EXISTS wallets ...
...
✅ Database migration completed!
```

### Step 5: Verify Database

In pgAdmin:
1. Expand "chainsettle" database
2. Expand "Schemas" → "public" → "Tables"
3. You should see tables: users, wallets, stocks, orders, trades, etc.

## Alternative: Using Command Line

If you have `psql` in your PATH:

```bash
# Connect to PostgreSQL
psql -U postgres

# Enter your password when prompted

# Create database
CREATE DATABASE chainsettle;

# Exit
\q

# Then run migrations
cd backend
npm run migrate
```

## Troubleshooting

### "Connection refused" or "Could not connect"
- Make sure PostgreSQL service is running
- Check Windows Services: `services.msc`
- Look for "postgresql-x64-XX" service
- Start it if it's stopped

### "Password authentication failed"
- Check `DB_PASSWORD` in `backend/.env`
- Make sure it matches your PostgreSQL password

### "Database does not exist"
- Create the database using pgAdmin (see Step 2 above)

### Can't find pgAdmin
- Reinstall PostgreSQL and make sure to check "pgAdmin" during installation
- Or download separately from: https://www.pgadmin.org/download/

## After Database is Set Up

Once migrations complete successfully, you can start the application:

```bash
# From root directory
npm run dev
```

Or separately:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```
