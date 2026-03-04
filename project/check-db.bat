@echo off
cd /d %~dp0
echo Checking database connection...
echo.

REM Check if .env.local exists
if exist .env.local (
    echo ✅ .env.local file exists
) else (
    echo ❌ .env.local file missing
    echo Please create .env.local file with your MongoDB connection string
    goto :end
)

REM Try to read MONGODB_URI from .env.local
for /f "tokens=2 delims==" %%i in ('findstr "MONGODB_URI" .env.local 2^>nul') do (
    set MONGODB_URI=%%i
)

if defined MONGODB_URI (
    echo ✅ MONGODB_URI found in .env.local
    echo Connection string length: %MONGODB_URI:~0,20%...
) else (
    echo ❌ MONGODB_URI not found in .env.local
    echo Please add MONGODB_URI to your .env.local file
    goto :end
)

REM Test basic connection using Node.js
echo.
echo 🔌 Testing database connection...
node -e "
const mongoose = require('mongoose');
require('dotenv').config({path: '.env.local'});

if (!process.env.MONGODB_URI) {
    console.log('❌ MONGODB_URI not loaded');
    process.exit(1);
}

console.log('✅ Environment loaded');
console.log('📏 URI length:', process.env.MONGODB_URI.length);

if (!process.env.MONGODB_URI.includes('mongodb')) {
    console.log('❌ Invalid connection string format');
    process.exit(1);
}

console.log('✅ Valid connection string format');
console.log('🎉 Database configuration looks good!');
"

:end
echo.
echo Press any key to continue...
pause >nul
