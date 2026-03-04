const mongoose = require('mongoose');


const MONGODB_URI ='mongodb+srv://abhinand:123@cluster0.chiuzxb.mongodb.net/bookcycle?retryWrites=true&w=majority&appName=Cluster0';

async function createCollection() {
  console.log('🔄 Connecting to MongoDB...');

  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);


    console.log('✅ Connected!');

    // Create a new collection called "books" by inserting one document
    await mongoose.connection.db.collection('books').insertOne({
      title: 'First Book',
      author: 'Unknown',
      createdAt: new Date(),
    });

    console.log('📚 New collection "books" created with a sample document!');

    // Verify collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📂 Collections in DB:');
    console.log(collections.map(c => `- ${c.name}`).join('\n'));
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

createCollection();
