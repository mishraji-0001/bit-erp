@echo off
setlocal
cd /d "%~dp0"
title BIT Unified ERP - Launcher
color 0B

echo ============================================================
echo   BIT Unified ERP  -  Launcher
echo   All 7 campuses, one portal
echo ============================================================
echo.

REM ---- 1. Prerequisite checks -------------------------------------------
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not on PATH.
  echo         Install Node.js 20+ from https://nodejs.org and retry.
  echo.
  pause
  exit /b 1
)

where pnpm >nul 2>nul
if errorlevel 1 (
  echo [INFO] pnpm not found. Attempting to install it globally...
  call npm install -g pnpm
  where pnpm >nul 2>nul
  if errorlevel 1 (
    echo [ERROR] Could not install pnpm. Run: npm install -g pnpm
    echo.
    pause
    exit /b 1
  )
)

REM ---- 2. Dependencies ---------------------------------------------------
if exist "node_modules" (
  echo [1/5] Dependencies already installed.
) else (
  echo [1/5] Installing dependencies ^(first run, may take a few minutes^)...
  call pnpm install
  if errorlevel 1 (
    echo [ERROR] pnpm install failed.
    echo.
    pause
    exit /b 1
  )
)

REM ---- 3. Prisma client + db package build ------------------------------
echo [2/5] Generating Prisma client and building database package...
call pnpm --filter @bit/db run generate
if errorlevel 1 (
  echo [WARN] Prisma generate failed - using existing client.
  echo        If a server is already running, close it first.
  echo        To regenerate manually run: pnpm db:generate
)
call pnpm --filter @bit/db build
if errorlevel 1 ( echo [ERROR] db package build failed. & pause & exit /b 1 )

REM ---- 4. Database schema + seed (only if missing) ----------------------
if exist "packages\db\prisma\dev.db" (
  echo [3/5] Database found - skipping create.
  echo [4/5] To reseed demo data run: pnpm db:reset
) else (
  echo [3/5] Creating database schema...
  call pnpm --filter @bit/db exec prisma db push --schema=prisma/schema.prisma --skip-generate
  if errorlevel 1 ( echo [ERROR] prisma db push failed. & pause & exit /b 1 )

  echo [4/5] Seeding demo data ^(100+ records per module^)...
  call pnpm --filter @bit/db run seed
  if errorlevel 1 ( echo [ERROR] seeding failed. & pause & exit /b 1 )
)

REM ---- 5. Launch API + Web in separate windows --------------------------
echo [5/5] Starting API and Web in separate windows...
start "BIT ERP - API (4000)" cmd /k "pnpm dev:api"
timeout /t 3 /nobreak >nul
start "BIT ERP - Web (3000)" cmd /k "pnpm dev:web"

echo.
echo ============================================================
echo   Started.
echo.
echo   API  : http://localhost:4000/api
echo   Web  : http://localhost:3000
echo.
echo   Demo logins ^(password: Bit@2026^)
echo     Student    student@bit.ac.in
echo     Faculty    anil.kumar@bit.ac.in
echo     COE        coe@bit.ac.in
echo     Accounts   accounts@bit.ac.in
echo     Admin      admin.jpr@bit.ac.in
echo     SuperAdmin superadmin@bit.ac.in
echo.
echo   Close the two new windows to stop the servers.
echo ============================================================
echo.
pause
exit /b 0
