import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Book from '@/models/Book';

const PREDEFINED_GENRES = [
  'Fiction',
  'Academic',
  'Science',
  'Technology',
  'History',
  'Biography',
  'Self-Help',
  'Business',
];

export async function GET(_request: NextRequest) {
  try {
    await dbConnect();

    // Aggregate counts by lowercased genre
    const agg = await Book.aggregate([
      { $match: { isAvailable: true } },
      {
        $group: {
          _id: { $toLower: '$genre' },
          count: { $sum: 1 },
        },
      },
    ]);

    const map = new Map<string, number>();
    for (const row of agg) {
      map.set(row._id as string, row.count as number);
    }

    const results = PREDEFINED_GENRES.map((g) => {
      const key = g.toLowerCase();
      return { genre: g, count: map.get(key) ?? 0 };
    });

    return NextResponse.json({ genres: results }, { status: 200 });
  } catch (error) {
    console.error('Genres count error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
