import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Rental from '@/models/Rental';
import Book from '@/models/Book';
import User from '@/models/User';
import mongoose from 'mongoose';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';

interface RentalRequest {
  bookId: string;
  weeks: number;
}

// Create a new rental
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { bookId, weeks } = (await request.json()) as RentalRequest;
    
    if (!bookId || !weeks || weeks < 1) {
      return NextResponse.json(
        { error: 'Invalid book ID or rental duration' },
        { status: 400 }
      );
    }
    
    // Get book details with owner info
    const book = await Book.findById(bookId);
    if (!book) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    // Check if book is available for rent
    if (!book.isAvailable) {
      return NextResponse.json(
        { error: 'This book is not available for rent at the moment' },
        { status: 400 }
      );
    }

    // Get user with balance
    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Calculate charges
    const rentalCharge = book.price * 0.05 * weeks;
    const depositAmount = book.price * 0.15;
    const totalPaid = rentalCharge + depositAmount;

    // Check user balance
    if (user.balance < totalPaid) {
      return NextResponse.json(
        { error: 'Insufficient balance for this rental' },
        { status: 400 }
      );
    }

    // Start transaction
    const dbSession = await mongoose.startSession();
    let result;
    
    try {
      await dbSession.withTransaction(async () => {
        // Deduct amount from user's balance
        user.balance -= totalPaid;
        await user.save({ session: dbSession });

        // Update book availability
        book.isAvailable = false;
        await book.save({ session: dbSession });

        // Create rental record
        const [rental] = await Rental.create([{
          userId: session.user.id,
          bookId,
          weeks,
          rentalCharge,
          depositAmount,
          totalPaid,
          status: 'active',
          refunded: false,
          rentedAt: new Date()
        }], { session: dbSession });

        result = {
          success: true,
          rental,
          paymentDetails: {
            rentalCharge,
            depositAmount,
            totalPaid
          }
        };
      });

      return NextResponse.json(result);
    } catch (error) {
      console.error('Transaction error:', error);
      return NextResponse.json(
        { error: 'Error processing rental. Please try again.' },
        { status: 500 }
      );
    } finally {
      await dbSession.endSession();
    }

  } catch (error) {
    console.error('Rental creation error:', error);
    return NextResponse.json(
      { error: 'Error creating rental' }, 
      { status: 500 }
    );
  }
}

// Get user's rentals
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rentals = await Rental.find({ userId: session.user.id })
      .populate<{ bookId: { _id: string; name: string; title: string; photo: string; price: number } }>('bookId', 'name title photo price')
      .sort({ rentedAt: -1 });

    return NextResponse.json(rentals);
  } catch (error) {
    console.error('Error fetching rentals:', error);
    return NextResponse.json(
      { error: 'Error fetching rentals' }, 
      { status: 500 }
     );
  }
}
