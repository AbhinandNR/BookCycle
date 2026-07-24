import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';

// Define the Genre schema
const genreSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  slug: { type: String, required: true, unique: true },
  books: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }]
});

// Check if the model exists before compiling it
const Genre = (mongoose.models.Genre as any) || mongoose.model<any>('Genre', genreSchema);

export async function GET() {
  try {
    await dbConnect();
    
    // Test the connection by finding all genres
    const genres = await Genre.find({}).lean();
    
    return NextResponse.json({ 
      success: true, 
      count: genres.length,
      data: genres 
    });
  } catch (error) {
    console.error('Database connection error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to connect to database',
        details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : String(error)) : undefined
      },
      { status: 500 }
    );
  }
}