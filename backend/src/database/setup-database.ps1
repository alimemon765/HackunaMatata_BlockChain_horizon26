# ChainSettle Database Setup Script
Write-Host "=== ChainSettle Database Setup ===" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is installed
$pgService = Get-Service -Name "*postgres*" -ErrorAction SilentlyContinue
$pgProcess = Get-Process -Name "*postgres*" -ErrorAction SilentlyContinue

if (-not $pgService -and -not $pgProcess) {
    Write-Host "PostgreSQL doesn't appear to be running." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please install PostgreSQL:" -ForegroundColor Yellow
    Write-Host "1. Download from: https://www.postgresql.org/download/windows/" -ForegroundColor White
    Write-Host "2. Install PostgreSQL (remember the password you set!)" -ForegroundColor White
    Write-Host "3. Start PostgreSQL service" -ForegroundColor White
    Write-Host "4. Run this script again" -ForegroundColor White
    Write-Host ""
    Write-Host "Or use pgAdmin to create the database manually:" -ForegroundColor Yellow
    Write-Host "1. Open pgAdmin" -ForegroundColor White
    Write-Host "2. Connect to PostgreSQL server" -ForegroundColor White
    Write-Host "3. Right-click 'Databases' -> Create -> Database" -ForegroundColor White
    Write-Host "4. Name: chainsettle" -ForegroundColor White
    Write-Host "5. Click Save" -ForegroundColor White
    exit 1
}

Write-Host "PostgreSQL appears to be installed." -ForegroundColor Green
Write-Host ""

# Check for common PostgreSQL installation paths
$pgPaths = @(
    "C:\Program Files\PostgreSQL",
    "C:\Program Files (x86)\PostgreSQL"
)

$psqlPath = $null
foreach ($basePath in $pgPaths) {
    if (Test-Path $basePath) {
        $versions = Get-ChildItem $basePath -Directory | Where-Object { $_.Name -match '^\d+\.?\d*$' }
        foreach ($version in $versions) {
            $testPath = Join-Path $version.FullName "bin\psql.exe"
            if (Test-Path $testPath) {
                $psqlPath = $testPath
                break
            }
        }
        if ($psqlPath) { break }
    }
}

if (-not $psqlPath) {
    Write-Host "Could not find psql.exe automatically." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please create the database manually using pgAdmin:" -ForegroundColor Yellow
    Write-Host "1. Open pgAdmin" -ForegroundColor White
    Write-Host "2. Connect to PostgreSQL server" -ForegroundColor White
    Write-Host "3. Right-click 'Databases' -> Create -> Database" -ForegroundColor White
    Write-Host "4. Name: chainsettle" -ForegroundColor White
    Write-Host "5. Click Save" -ForegroundColor White
    Write-Host ""
    Write-Host "Then run: cd backend && npm run migrate" -ForegroundColor Cyan
    exit 1
}

Write-Host "Found PostgreSQL at: $psqlPath" -ForegroundColor Green
Write-Host ""

# Read .env file to get database credentials
$envFile = Join-Path $PSScriptRoot "..\.env"
if (-not (Test-Path $envFile)) {
    Write-Host "Error: backend/.env file not found!" -ForegroundColor Red
    exit 1
}

$envContent = Get-Content $envFile
$dbUser = ($envContent | Select-String "DB_USER=(.+)$").Matches.Groups[1].Value
$dbPassword = ($envContent | Select-String "DB_PASSWORD=(.+)$").Matches.Groups[1].Value
$dbHost = ($envContent | Select-String "DB_HOST=(.+)$").Matches.Groups[1].Value
$dbPort = ($envContent | Select-String "DB_PORT=(.+)$").Matches.Groups[1].Value

if (-not $dbUser) { $dbUser = "postgres" }
if (-not $dbHost) { $dbHost = "localhost" }
if (-not $dbPort) { $dbPort = "5432" }

Write-Host "Database Configuration:" -ForegroundColor Cyan
Write-Host "  Host: $dbHost" -ForegroundColor White
Write-Host "  Port: $dbPort" -ForegroundColor White
Write-Host "  User: $dbUser" -ForegroundColor White
Write-Host ""

if ([string]::IsNullOrWhiteSpace($dbPassword)) {
    Write-Host "Note: DB_PASSWORD is empty. If PostgreSQL requires a password," -ForegroundColor Yellow
    Write-Host "      please update backend/.env with DB_PASSWORD=your_password" -ForegroundColor Yellow
    Write-Host ""
}

# Try to create database
Write-Host "Attempting to create database 'chainsettle'..." -ForegroundColor Cyan

$env:PGPASSWORD = $dbPassword
$createDbCmd = "& '$psqlPath' -h $dbHost -p $dbPort -U $dbUser -d postgres -c 'CREATE DATABASE chainsettle;'"

try {
    $result = Invoke-Expression $createDbCmd 2>&1
    if ($LASTEXITCODE -eq 0 -or ($result -match "already exists")) {
        Write-Host "Database 'chainsettle' is ready!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next step: Run migrations" -ForegroundColor Cyan
        Write-Host "  cd backend" -ForegroundColor White
        Write-Host "  npm run migrate" -ForegroundColor White
    } else {
        Write-Host "Error creating database. Please create it manually:" -ForegroundColor Red
        Write-Host $result -ForegroundColor Red
    }
} catch {
    Write-Host "Could not create database automatically." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please create it manually using pgAdmin:" -ForegroundColor Yellow
    Write-Host "1. Open pgAdmin" -ForegroundColor White
    Write-Host "2. Connect to PostgreSQL server" -ForegroundColor White
    Write-Host "3. Right-click Databases -> Create -> Database" -ForegroundColor White
    Write-Host "4. Name: chainsettle" -ForegroundColor White
    Write-Host "5. Click Save" -ForegroundColor White
}

$env:PGPASSWORD = ""
