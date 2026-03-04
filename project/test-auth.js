const mongoose = require('mongoose');
require('dotenv').config({path: '.env.local'});

async function testAuth() {
  try {
    console.log('🔍 Testing MongoDB authentication...\n');

    const uri = process.env.MONGODB_URI;
    console.log('📏 Connection string length:', uri.length);
    console.log('🔐 Contains credentials:', uri.includes('@'));

    if (!uri) {
      console.log('❌ MONGODB_URI not found');
      return;
    }

    console.log('\n🔌 Attempting connection...');

    // Test with timeout
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });

    console.log('✅ Authentication successful!');
    console.log('📊 Connected to:', mongoose.connection.name);

    const collections = await mongoose.connection.db.collections();
    console.log('📋 Available collections:', collections.map(c => c.collectionName));

    await mongoose.disconnect();

  } catch (error) {
    console.log('\n❌ Authentication failed:');
    console.log('Error:', error.message);

    if (error.message.includes('authentication failed')) {
      console.log('\n🔧 Fix suggestions:');
      console.log('1. Check username and password in MongoDB Atlas');
      console.log('2. Verify database name in connection string');
      console.log('3. Ensure user has access to the database');
      console.log('4. Check if IP address is whitelisted');
      console.log('5. Verify cluster URL is correct');
    }
  }
}

testAuth();
