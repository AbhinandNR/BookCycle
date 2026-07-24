import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Rental from '@/models/Rental';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';

// Handle book return and deposit refund
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rental = await Rental.findById(params.id);
    
    if (!rental) {
      return NextResponse.json({ error: 'Rental not found' }, { status: 404 });
    }

    if (rental.status === 'returned') {
      return NextResponse.json(
        { error: 'Book already returned' }, 
        { status: 400 }
      );
    }

    // Update rental status
    rental.status = 'returned';
    
    // Process deposit refund
    // TODO: Implement actual refund logic here
    // For now, we'll just mark it as refunded
    rental.refunded = true;
    
    await rental.save();

    return NextResponse.json({ 
      success: true, 
      message: 'Book returned successfully',
      refundAmount: rental.depositAmount
    });

  } catch (error) {
    console.error('Error processing return:', error);
    return NextResponse.json(
      { error: 'Error processing return' }, 
      { status: 500 }
    );
  }
}
