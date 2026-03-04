const dotenv = require('dotenv');
const mongoose = require('mongoose');

async function testConnection() {
  try {
    // Load environment variables
    dotenv.config({ path: '.env.local' });

    console.log('🔍 Testing MongoDB connection...');
    console.log('MONGODB_URI exists:', !!process.env.MONGODB_URI);

    if (!process.env.MONGODB_URI) {
      console.error('❌ MONGODB_URI is not defined in .env.local');
      return;
    }

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Successfully connected to MongoDB!');

    // Test a simple operation
    const db = mongoose.connection.db;
    const collections = await db.collections();
    console.log('📊 Available collections:', collections.map(c => c.collectionName));

    await mongoose.disconnect();
    console.log('✅ Connection test completed successfully!');

  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();
