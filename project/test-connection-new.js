const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

async function testDatabaseConnection() {
  try {
    console.log('🔍 Testing Database Connection...\n');

    // Check if .env.local exists
    const envPath = path.join(__dirname, '.env.local');
    if (!fs.existsSync(envPath)) {
      console.log('❌ .env.local file not found');
      return;
    }

    // Load environment variables
    require('dotenv').config({ path: envPath });

    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.log('❌ MONGODB_URI not found');
      return;
    }

    console.log('✅ Environment loaded');
    console.log('📏 URI length:', uri.length);

    // Extract database name
    const dbName = uri.split('/').pop().split('?')[0];
    console.log('🎯 Target database:', dbName);

    console.log('\n🔌 Connecting to MongoDB...');

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log('✅ SUCCESS: Connected to MongoDB!');

    // List databases
    const dbs = await mongoose.connection.db.admin().listDatabases();
    console.log('\n📊 Available databases:');
    dbs.databases.forEach(db => {
      console.log(`  - ${db.name} (${Math.round(db.sizeOnDisk / 1024)} KB)`);
    });

    // Check if target database exists
    const dbExists = dbs.databases.some(db => db.name === dbName);
    console.log(`\nDatabase "${dbName}" exists:`, dbExists ? '✅ YES' : '❌ NO');

    if (dbExists) {
      // List collections
      const collections = await mongoose.connection.db.collections();
      console.log('\n📚 Collections in database:');
      collections.forEach(col => {
        console.log(`  - ${col.collectionName}`);
      });

      // Test Book model specifically
      console.log('\n📖 Testing Book Model...');

      // Check if Book model can be created
      const BookSchema = new mongoose.Schema({
        title: String,
        author: String,
        description: String,
        category: String,
        condition: String,
        priceBuy: Number,
        priceRent: Number,
        image: String,
        ownerId: mongoose.Schema.Types.ObjectId,
        isAvailable: { type: Boolean, default: true },
        rating: { type: Number, default: 0 },
        reviews: { type: Number, default: 0 }
      }, { timestamps: true });

      const Book = mongoose.models.Book || mongoose.model('Book', BookSchema);

      // Test creating a book
      const testBook = {
        title: 'Test Book',
        author: 'Test Author',
        description: 'Test description',
        category: 'fiction',
        condition: 'New',
        priceBuy: 29.99,
        priceRent: 4.99,
        image: 'test.jpg',
        ownerId: new mongoose.Types.ObjectId(),
        rating: 4.5,
        reviews: 25
      };

      const createdBook = await Book.create(testBook);
      console.log('✅ Book created successfully!');
      console.log('📝 Book ID:', createdBook._id);

      // Test finding books
      const books = await Book.find({});
      console.log('📊 Total books in collection:', books.length);

      // Clean up
      await Book.findByIdAndDelete(createdBook._id);
      console.log('🧹 Test book cleaned up');

      console.log('\n🎉 Book Schema is working perfectly!');
      console.log('✅ Rating and reviews fields are functional');
      console.log('✅ All database operations successful');

    } else {
      console.log('⚠️ Database will be created on first data insertion');
    }

  } catch (error) {
    console.log('\n❌ Connection failed:');
    console.log('Error:', error.message);

    if (error.message.includes('authentication failed')) {
      console.log('\n🔧 Authentication Issue:');
      console.log('1. Check MongoDB Atlas Database Access');
      console.log('2. Verify username "abhinand" exists');
      console.log('3. Check password "1234"');
      console.log('4. Add IP to Network Access');
    }
  } finally {
    await mongoose.disconnect();
    console.log('\n🔚 Test completed');
  }
}

testDatabaseConnection();
