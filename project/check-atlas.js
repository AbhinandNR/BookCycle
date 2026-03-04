const mongoose = require('mongoose');
require('dotenv').config({path: '.env.local'});

async function checkDatabase() {
  try {
    console.log('🔍 Checking MongoDB Atlas database...\n');

    const uri = process.env.MONGODB_URI;
    console.log('📏 Connection string length:', uri.length);

    if (!uri) {
      console.log('❌ MONGODB_URI not found in .env.local');
      return;
    }

    // Extract database name from URI
    const dbName = uri.split('/').pop().split('?')[0];
    console.log('🎯 Target database:', dbName);

    console.log('\n🔌 Attempting to connect...');

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log('✅ Connected to MongoDB Atlas!');

    // List all databases
    const admin = mongoose.connection.db.admin();
    const dbList = await admin.listDatabases();
    console.log('\n📊 Available databases:');
    dbList.databases.forEach(db => {
      console.log(`  - ${db.name} (${db.sizeOnDisk} bytes)`);
    });

    // Check if target database exists
    const targetDb = dbList.databases.find(db => db.name === dbName);
    if (targetDb) {
      console.log(`\n✅ Database "${dbName}" exists!`);
      console.log(`📏 Size: ${targetDb.sizeOnDisk} bytes`);

      // List collections in the database
      const collections = await mongoose.connection.db.collections();
      console.log('\n📋 Collections in database:');
      if (collections.length === 0) {
        console.log('  (No collections yet - database is empty)');
      } else {
        collections.forEach(col => {
          console.log(`  - ${col.collectionName}`);
        });
      }
    } else {
      console.log(`\n❌ Database "${dbName}" does not exist`);
      console.log('💡 It will be created automatically when you insert data');
    }

    await mongoose.disconnect();
    console.log('\n✅ Check completed!');

  } catch (error) {
    console.log('\n❌ Connection failed:');
    console.log('Error:', error.message);

    if (error.message.includes('authentication failed')) {
      console.log('\n🔧 Authentication issue detected');
      console.log('💡 Check your username and password in MongoDB Atlas');
    }
  }
}

checkDatabase();
