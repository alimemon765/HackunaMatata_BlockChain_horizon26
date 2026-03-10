# Database Setup Instructions

## Option 1: Using PostgreSQL Command Line (if psql is in PATH)

1. Open a terminal and run:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create the database
CREATE DATABASE chainsettle;

# Exit psql
\q
```

## Option 2: Using pgAdmin (GUI)

1. Open pgAdmin
2. Connect to your PostgreSQL server
3. Right-click on "Databases" → "Create" → "Database"
4. Name: `chainsettle`
5. Click "Save"

## Option 3: Update Database Password

If your PostgreSQL requires a password:

1. Edit `backend/.env`
2. Update `DB_PASSWORD=your_actual_password`
3. Save the file

## After Database is Created

Run migrations:
```bash
cd backend
npm run migrate
```

## Verify Database Connection

The migration script will create all necessary tables. If you see errors, check:
- PostgreSQL service is running
- Database name matches `DB_NAME` in `.env`
- Username and password are correct
- Database exists
