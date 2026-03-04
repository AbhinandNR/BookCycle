import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Book from '@/models/Book';

export async function GET() {
  try {
    // Verify admin authentication
    const session = await getServerSession(authOptions);
    
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    // Get total users count
    const totalUsers = await User.countDocuments({});
    
    // Get total books count
    const totalBooks = await Book.countDocuments({});
    
    // Get books for rent and sale counts
    const booksForRent = await Book.countDocuments({ category: 'rent', isAvailable: true });
    const booksForSale = await Book.countDocuments({ category: 'sell', isAvailable: true });
    
    // Get recent users with their book counts
    const usersWithBookCounts = await User.aggregate([
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: 'ownerId',
          as: 'books'
        }
      },
      {
        $project: {
          name: 1,
          email: 1,
          bookCount: { $size: '$books' },
          lastActive: 1
        }
      },
      { $sort: { lastActive: -1 } },
      { $limit: 5 }
    ]);

    return NextResponse.json({
      totalUsers,
      totalBooks,
      booksForRent,
      booksForSale,
      recentUsers: usersWithBookCounts,
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
