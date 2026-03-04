const mongoose = require('mongoose');
require('dotenv').config({path: '.env.local'});

async function runDatabaseTest() {
  console.log('🚀 MongoDB Database Test\n');
  console.log('=' .repeat(50));

  try {
    // Check environment variables
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI not found in .env.local');
    }

    console.log('✅ Environment variables loaded');
    console.log('📏 Connection string length:', uri.length);

    // Parse connection string
    const dbName = uri.split('/').pop().split('?')[0];
    console.log('🎯 Target database:', dbName);

    console.log('\n🔌 Attempting to connect to MongoDB Atlas...');

    // Connect with timeout
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });

    console.log('✅ SUCCESSFULLY CONNECTED TO MONGODB ATLAS!');

    // Get connection info
    const connectionInfo = {
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      database: mongoose.connection.name,
    };

    console.log('\n📊 Connection Details:');
    console.log('Host:', connectionInfo.host);
    console.log('Database:', connectionInfo.database);

    // List all databases
    console.log('\n📋 Available Databases:');
    const dbList = await mongoose.connection.db.admin().listDatabases();
    dbList.databases.forEach(db => {
      console.log(`  - ${db.name} (${Math.round(db.sizeOnDisk / 1024)} KB)`);
    });

    // Check if target database exists
    const targetDbExists = dbList.databases.some(db => db.name === dbName);
    if (targetDbExists) {
      console.log(`\n✅ Database "${dbName}" exists!`);

      // List collections in target database
      const collections = await mongoose.connection.db.collections();
      console.log('\n📚 Collections in database:');
      if (collections.length === 0) {
        console.log('  (Empty database - no collections yet)');
      } else {
        collections.forEach(col => {
          console.log(`  - ${col.collectionName}`);
        });
      }
    } else {
      console.log(`\n⚠️ Database "${dbName}" not found`);
      console.log('💡 It will be created when you insert data');
    }

    // Test creating a collection
    console.log('\n🧪 Testing collection creation...');
    const testCollection = mongoose.connection.db.collection('test_connection');
    const testResult = await testCollection.insertOne({
      test: true,
      timestamp: new Date(),
      message: 'Database connection test successful!'
    });

    console.log('✅ Test document inserted');
    console.log('📝 Document ID:', testResult.insertedId);

    // Clean up test document
    await testCollection.deleteOne({ _id: testResult.insertedId });
    console.log('🧹 Test document cleaned up');

    console.log('\n🎉 DATABASE TEST COMPLETED SUCCESSFULLY!');
    console.log('✅ Your MongoDB connection is working perfectly');
    console.log('✅ You can now use all your collections:');
    console.log('   - books, users, carts, orders, notes, genres');

  } catch (error) {
    console.log('\n❌ DATABASE CONNECTION FAILED');
    console.log('Error:', error.message);

    console.log('\n🔧 TROUBLESHOOTING:');

    if (error.message.includes('authentication failed')) {
      console.log('\n🔐 AUTHENTICATION ISSUES:');
      console.log('1. Check username and password in MongoDB Atlas');
      console.log('2. Verify user "abhinand" exists in Database Access');
      console.log('3. Ensure password is exactly "1234"');
      console.log('4. Check user permissions');

      console.log('\n🌐 NETWORK ISSUES:');
      console.log('5. Add your IP to Network Access in Atlas');
      console.log('6. Or allow access from anywhere (0.0.0.0/0)');

      console.log('\n🔌 CLUSTER ISSUES:');
      console.log('7. Verify cluster is running (not paused)');
      console.log('8. Check cluster connection string');
    }

    console.log('\n📋 Your connection string:');
    console.log(uri.replace(/:[^:]+@/, ':***@')); // Hide password
  } finally {
    await mongoose.disconnect();
    console.log('\n' + '=' .repeat(50));
    console.log('🔚 Database test finished');
  }
}

runDatabaseTest();
