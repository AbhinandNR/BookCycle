// Simple MongoDB connection test
const mongoose = require('mongoose');
require('dotenv').config({path: '.env.local'});

const testConnection = async () => {
  try {
    console.log('🔌 Testing MongoDB connection...\n');

    const uri = process.env.MONGODB_URI;
    console.log('URI length:', uri?.length || 'undefined');
    console.log('URI exists:', !!uri);

    if (!uri) {
      console.log('\n❌ MONGODB_URI not found in .env.local');
      return;
    }

    console.log('\n📊 Connection string (password hidden):');
    console.log(uri.replace(/:[^:]+@/, ':***@'));

    console.log('\n🔌 Attempting connection...');

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log('✅ SUCCESS: Connected to MongoDB Atlas!');

    const dbName = uri.split('/').pop().split('?')[0];
    console.log('🎯 Database:', dbName);

    const dbs = await mongoose.connection.db.admin().listDatabases();
    console.log('\n📋 Available databases:');
    dbs.databases.forEach(db => {
      console.log(`  - ${db.name}`);
    });

    const exists = dbs.databases.some(db => db.name === dbName);
    console.log(`\nDatabase "${dbName}" exists:`, exists ? '✅ YES' : '❌ NO');

    if (exists) {
      const collections = await mongoose.connection.db.collections();
      console.log('\n📚 Collections:');
      collections.forEach(col => {
        console.log(`  - ${col.collectionName}`);
      });
    }

    await mongoose.disconnect();
    console.log('\n🎉 Database is ready to use!');

  } catch (error) {
    console.log('\n❌ Connection failed:');
    console.log('Error:', error.message);

    if (error.message.includes('authentication failed')) {
      console.log('\n🔧 Fix authentication:');
      console.log('1. Go to MongoDB Atlas → Database Access');
      console.log('2. Check if user "abhinand" exists');
      console.log('3. Verify password is "1234"');
      console.log('4. Add IP to Network Access');
    }
  }
};

testConnection();
