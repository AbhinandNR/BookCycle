const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

async function testDatabaseConnection() {
  console.log('🔍 Testing MongoDB connection...\n');

  try {
    // Check if .env.local exists
    const envPath = path.join(__dirname, '.env.local');
    if (!fs.existsSync(envPath)) {
      console.log('❌ .env.local file not found');
      return;
    }

    console.log('✅ .env.local file exists');

    // Load environment variables
    require('dotenv').config({ path: envPath });

    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      console.log('❌ MONGODB_URI not found in .env.local');
      console.log('💡 Please add MONGODB_URI to your .env.local file');
      return;
    }

    console.log('✅ MONGODB_URI found');
    console.log('📏 Connection string length:', mongoUri.length);

    // Validate format
    if (!mongoUri.includes('mongodb://') && !mongoUri.includes('mongodb+srv://')) {
      console.log('❌ Invalid MongoDB connection string format');
      console.log('💡 Connection string should start with mongodb:// or mongodb+srv://');
      return;
    }

    console.log('✅ Valid MongoDB connection string format');

    // Test actual connection
    console.log('\n🔌 Attempting to connect to MongoDB...');

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });

    console.log('✅ Successfully connected to MongoDB!');

    // Get database info
    const db = mongoose.connection.db;
    const collections = await db.collections();
    console.log('📊 Available collections:', collections.map(c => c.collectionName));

    // Test a simple operation
    const testCollection = db.collection('test_connection');
    const result = await testCollection.insertOne({
      test: true,
      timestamp: new Date(),
      message: 'Database connection test successful'
    });

    console.log('✅ Test document inserted with ID:', result.insertedId);

    // Clean up test document
    await testCollection.deleteOne({ _id: result.insertedId });
    console.log('🧹 Test document cleaned up');

    await mongoose.disconnect();
    console.log('\n🎉 Database connection test completed successfully!');
    console.log('💡 Your MongoDB connection is working perfectly');

  } catch (error) {
    console.log('\n❌ Database connection failed:');
    console.log('Error:', error.message);

    if (error.message.includes('authentication failed')) {
      console.log('💡 Check your MongoDB username and password');
    } else if (error.message.includes('getaddrinfo ENOTFOUND')) {
      console.log('💡 Check your MongoDB cluster URL');
    } else if (error.message.includes('connection timed out')) {
      console.log('💡 Check your network connection and MongoDB cluster status');
    }
  }
}

testDatabaseConnection();
