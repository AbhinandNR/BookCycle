import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Book from '@/models/Book';

export async function GET(_request: NextRequest) {
  try {
    await dbConnect();
    const books = await Book.find({ category: 'rent' })
      .sort({ createdAt: -1 })
      .select('name title condition photo');

    return NextResponse.json({ books }, { status: 200 });
  } catch (error) {
    console.error('Rent books fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
