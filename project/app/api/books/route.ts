import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Book from '@/models/Book';
import { verifyToken } from '@/lib/auth';

// Reusable MongoDB connection function
async function connectDB() {
  try {
    await dbConnect();
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw new Error('Database connection failed');
  }
}

type BookData = {
  name: string;
  title: string;
  condition: string;
  price?: number;
  photo: string;
  category?: string;
};

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const type = searchParams.get('type'); // 'buy' or 'rent'
    const search = searchParams.get('search');
    const genreParam = searchParams.get('genre');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    
    let query: any = { isAvailable: true };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (genreParam && genreParam !== 'all') {
      // Case-insensitive exact match on genre
      query.genre = { $regex: `^${genreParam}$`, $options: 'i' };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
      ];
    }
    
    console.log('📚 Books query:', JSON.stringify(query, null, 2));
    
    const [books, total] = await Promise.all([
      Book.find(query)
        .populate('ownerId', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Book.countDocuments(query)
    ]);
    
    console.log(`📊 Found ${books.length} books (${total} total)`);

    return NextResponse.json({
      books,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      limit
    }, { status: 200 });
  } catch (error) {
    console.error('Books fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    // 1. Verify authentication
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // 2. Parse request body safely
    let body;
    try {
      body = await request.json();
      console.log('📩 Received body:', body);
    } catch (error) {
      console.error('Error parsing request body:', error);
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    // 3. Extract and validate required fields
    const { name, title, condition, price, photo, category = 'sell', genre, description, ownerId } = body;
    const errors: string[] = [];

    // Validate required fields
    if (!name?.trim()) errors.push('name');
    if (!category) errors.push('category');
    if (!genre?.trim()) errors.push('genre');
    if (!condition?.trim()) errors.push('condition');
    if (!photo?.trim()) errors.push('photo');
    if (!ownerId?.trim()) errors.push('ownerId');
    
    // Category-specific validation
    if (category === 'rent') {
      if (!title?.trim()) errors.push('title (required for rent)');
    } else if (category === 'sell') {
      if (!price || isNaN(Number(price)) || Number(price) < 0) {
        errors.push('price (valid number required for sell)');
      }
    } else {
      errors.push('category (must be sell or rent)');
    }

    // Return validation errors
    if (errors.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${errors.join(', ')}` },
        { status: 400 }
      );
    }

    // 4. Normalize condition
    const conditionMap: Record<string, 'New'|'Like New'|'Good'|'Fair'> = {
      'new': 'New',
      'like-new': 'Like New', 
      'like new': 'Like New',
      'good': 'Good',
      'fair': 'Fair',
      'poor': 'Fair',
    };
    const normalizedCondition = conditionMap[condition.toLowerCase()] || condition;

    // 5. Prepare book data
    const bookData: any = {
      name: name.trim(),
      category,
      genre: genre.trim(),
      condition: normalizedCondition,
      photo: photo.trim(),
      ownerId,
      description: description?.trim() || 'No description provided',
      isAvailable: true,
      rating: 0,
      reviews: 0
    };

    // Add category-specific fields
    if (category === 'rent') {
      bookData.title = title.trim();
      bookData.price = 0; // Set to 0 for rent, as per schema requirement
    } else {
      bookData.price = Number(price);
      if (title?.trim()) bookData.title = title.trim();
    }

    console.log('Creating book with data:', bookData);

    // 6. Save to database
    const savedBook = await Book.create(bookData);

    // 7. Return success response
    return NextResponse.json(
      { success: true, book: savedBook },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('POST /api/books error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}