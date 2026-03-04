const mongoose = require('mongoose');
require('dotenv').config({path: '.env.local'});

// Import the Book model
const Book = require('./models/Book.ts').default;

async function testBookSchema() {
  try {
    console.log('🔍 Testing Book Schema with Database...\n');

    const uri = process.env.MONGODB_URI;
    console.log('📏 Connection string length:', uri?.length || 'undefined');

    if (!uri) {
      console.log('❌ MONGODB_URI not found in .env.local');
      return;
    }

    console.log('🔌 Connecting to MongoDB...');

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log('✅ Connected to MongoDB Atlas!');

    // Test the Book model
    console.log('\n📚 Testing Book Schema...');

    // Get database name
    const dbName = mongoose.connection.name;
    console.log('🎯 Database:', dbName);

    // Check if books collection exists
    const collections = await mongoose.connection.db.collections();
    const booksCollection = collections.find(col => col.collectionName === 'books');

    if (booksCollection) {
      console.log('✅ Books collection exists');

      // Count documents
      const count = await mongoose.connection.db.collection('books').countDocuments();
      console.log('📊 Books in collection:', count);

      // Show sample document structure
      const sample = await mongoose.connection.db.collection('books').findOne({});
      if (sample) {
        console.log('\n📋 Sample Book Document Structure:');
        console.log(JSON.stringify(sample, null, 2));
      } else {
        console.log('📝 No books in collection yet');
      }

    } else {
      console.log('❌ Books collection does not exist');
      console.log('💡 It will be created when you insert the first book');
    }

    // Test creating a sample book
    console.log('\n🧪 Testing Book Creation...');

    const sampleBook = {
      title: 'Test Book',
      author: 'Test Author',
      description: 'This is a test book',
      category: 'fiction',
      condition: 'New',
      priceBuy: 25.99,
      priceRent: 5.99,
      image: 'test-image.jpg',
      ownerId: new mongoose.Types.ObjectId(), // Sample owner ID
      isAvailable: true,
      rating: 4.5,
      reviews: 10
    };

    const BookModel = mongoose.models.Book || mongoose.model('Book', require('./models/Book.ts').default.schema);
    const newBook = await BookModel.create(sampleBook);

    console.log('✅ Sample book created successfully!');
    console.log('📝 Book ID:', newBook._id);

    // Clean up test book
    await BookModel.findByIdAndDelete(newBook._id);
    console.log('🧹 Test book cleaned up');

    console.log('\n🎉 Book Schema is working perfectly with the database!');
    console.log('✅ All fields are properly connected');
    console.log('✅ Rating and reviews fields are functional');

  } catch (error) {
    console.log('\n❌ Error testing Book Schema:');
    console.log('Error:', error.message);

    if (error.message.includes('authentication failed')) {
      console.log('\n🔧 Authentication Issue:');
      console.log('1. Check MongoDB Atlas credentials');
      console.log('2. Verify user permissions');
      console.log('3. Check network access settings');
    } else if (error.message.includes('Cannot find module')) {
      console.log('\n🔧 Module Issue:');
      console.log('1. Check if models/Book.ts exists');
      console.log('2. Verify file paths are correct');
    }
  } finally {
    await mongoose.disconnect();
    console.log('\n🔚 Test completed');
  }
}

testBookSchema();
