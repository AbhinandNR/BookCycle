import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

export async function GET() {
  try {
    // Use the connection string directly for testing
    const MONGODB_URI = 'mongodb+srv://abhinand:1234@cluster0.tp0v3ce.mongodb.net/bookcycle?retryWrites=true&w=majority';
    
    console.log('🔄 Attempting to connect to MongoDB...');
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // 5 second timeout
    });
    
    console.log('✅ Successfully connected to MongoDB!');
    
    // Get database info
    const db = mongoose.connection.db;
    const collections = await db?.listCollections().toArray() || [];
    
    return NextResponse.json({
      success: true,
      message: 'Successfully connected to MongoDB!',
      collections: collections.map(c => c.name)
    });
    
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        code: error.code,
        name: error.name
      },
      { status: 500 }
    );
  } finally {
    // Close the connection
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  }
}
