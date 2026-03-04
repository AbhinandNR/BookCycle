@echo off
cd /d %~dp0
echo 🚀 MongoDB Database Test
echo ============================
echo.

REM Check if .env.local exists
if not exist .env.local (
    echo ❌ .env.local file not found
    echo Please create .env.local with your MongoDB connection string
    goto :end
)

echo ✅ .env.local file found
echo.

REM Test connection using Node.js
echo 🔌 Testing MongoDB connection...
echo.

node -e "
const mongoose = require('mongoose');
require('dotenv').config({path: '.env.local'});

async function test() {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.log('❌ MONGODB_URI not found');
      return;
    }

    console.log('✅ Environment loaded');
    console.log('📏 URI length:', uri.length);

    const dbName = uri.split('/').pop().split('?')[0];
    console.log('🎯 Target database:', dbName);

    console.log('🔌 Connecting...');

    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });

    console.log('✅ SUCCESS: Connected to MongoDB Atlas!');

    const dbs = await mongoose.connection.db.admin().listDatabases();
    console.log('📊 Databases:', dbs.databases.map(d => d.name));

    const exists = dbs.databases.some(d => d.name === dbName);
    console.log('Database exists:', exists ? '✅ YES' : '❌ NO');

    await mongoose.disconnect();
    console.log('🎉 Test completed successfully!');

  } catch (error) {
    console.log('❌ FAILED:', error.message);
    if (error.message.includes('authentication failed')) {
      console.log('🔧 Fix: Check username/password in MongoDB Atlas');
    }
  }
}

test();
"

:end
echo.
echo ============================
echo 🔚 Test finished
pause
