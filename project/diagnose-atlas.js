const mongoose = require('mongoose');
require('dotenv').config({path: '.env.local'});

async function diagnoseAtlas() {
  try {
    console.log('🔍 MongoDB Atlas Diagnostic Tool\n');

    const uri = process.env.MONGODB_URI;
    console.log('📋 Connection String Analysis:');
    console.log('Full URI:', uri.replace(/:[^:]+@/, ':***@')); // Hide password

    // Extract components
    const urlParts = uri.replace('mongodb+srv://', '').split('@');
    const credentials = urlParts[0].split(':');
    const hostDb = urlParts[1].split('/');

    console.log('\n📊 Components:');
    console.log('Username:', credentials[0]);
    console.log('Host:', hostDb[0]);
    console.log('Database:', hostDb[1]?.split('?')[0] || 'default');

    console.log('\n🔌 Testing Connection...');

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });

    console.log('✅ Successfully connected to MongoDB Atlas!');

    // Get server info
    const serverInfo = await mongoose.connection.db.admin().serverInfo();
    console.log('\n📊 Server Information:');
    console.log('Version:', serverInfo.version);
    console.log('Uptime:', Math.round(serverInfo.uptime / 3600), 'hours');

    // List databases
    const dbList = await mongoose.connection.db.admin().listDatabases();
    console.log('\n📋 Available Databases:');
    dbList.databases.forEach(db => {
      console.log(`  ${db.name} (${Math.round(db.sizeOnDisk / 1024)} KB)`);
    });

    // Check target database
    const targetDb = hostDb[1]?.split('?')[0];
    const dbExists = dbList.databases.some(db => db.name === targetDb);

    if (dbExists) {
      console.log(`\n✅ Target database "${targetDb}" exists!`);
    } else {
      console.log(`\n⚠️ Target database "${targetDb}" not found`);
      console.log('💡 It will be created when you first insert data');
    }

    await mongoose.disconnect();
    console.log('\n🎉 Diagnosis completed successfully!');

  } catch (error) {
    console.log('\n❌ Connection failed:');
    console.log('Error:', error.message);

    console.log('\n🔧 Troubleshooting:');

    if (error.message.includes('authentication failed')) {
      console.log('1. Check username and password in MongoDB Atlas');
      console.log('2. Verify user permissions');
      console.log('3. Ensure IP address is whitelisted');
    } else if (error.message.includes('getaddrinfo ENOTFOUND')) {
      console.log('1. Check cluster URL in connection string');
      console.log('2. Verify cluster is running in Atlas');
    } else if (error.message.includes('connection timed out')) {
      console.log('1. Check network access in Atlas');
      console.log('2. Verify firewall settings');
    }

    console.log('\n📝 Your connection string:');
    console.log(process.env.MONGODB_URI.replace(/:[^:]+@/, ':***@'));
  }
}

diagnoseAtlas();
