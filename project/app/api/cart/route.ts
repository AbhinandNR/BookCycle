import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Cart from '@/models/Cart';
import Book from '@/models/Book';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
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
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    await dbConnect();
    
    let cart = await Cart.findOne({ userId: decoded.userId }).populate('items.bookId');
    
    if (!cart) {
      cart = await Cart.create({ userId: decoded.userId, items: [], totalAmount: 0 });
    }

    return NextResponse.json({ cart });
  } catch (error) {
    console.error('Cart fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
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
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    await dbConnect();
    
    const { bookId, type, quantity = 1, rentPeriod, totalPrice } = await request.json();
    
    const book = await Book.findById(bookId);
    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    // Determine base price from book (DB value)
    const candidateBuy = (book as any).priceBuy ?? (book as any).price ?? null;
    const candidateRent = (book as any).priceRent ?? (book as any).price ?? null;
    const baseRaw = type === 'buy' ? candidateBuy : candidateRent;
    const basePrice = typeof baseRaw === 'number' ? baseRaw : Number(baseRaw);
    if (!Number.isFinite(basePrice)) {
      return NextResponse.json(
        { error: 'Book price unavailable for this action' },
        { status: 400 }
      );
    }
    // Compute effective price/subtotal
    let price = basePrice; // stored item.price
    let subtotal = basePrice * quantity;
    if (type === 'rent') {
      const weeklyPrice = Math.round(basePrice * 0.05);
      price = weeklyPrice; // store per-week price for rent items
      const weeks = typeof rentPeriod === 'number' ? rentPeriod : 1;
      subtotal = Number.isFinite(totalPrice) ? Number(totalPrice) : weeklyPrice * weeks;
    }

    let cart = await Cart.findOne({ userId: decoded.userId });
    
    if (!cart) {
      cart = new Cart({ userId: decoded.userId, items: [], totalAmount: 0 });
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      (item: any) => item.bookId.toString() === bookId && item.type === type
    );

    if (existingItemIndex > -1) {
      // Update existing item
      if (type === 'buy') {
        cart.items[existingItemIndex].quantity += quantity;
        cart.items[existingItemIndex].subtotal = cart.items[existingItemIndex].price * cart.items[existingItemIndex].quantity;
      } else {
        // rent: keep quantity as 1, update rentPeriod and subtotal
        const weeks = typeof rentPeriod === 'number' ? rentPeriod : ((cart.items[existingItemIndex] as any).rentPeriod || 1);
        (cart.items[existingItemIndex] as any).rentPeriod = weeks;
        cart.items[existingItemIndex].price = Math.round(basePrice * 0.05);
        cart.items[existingItemIndex].subtotal = Number.isFinite(totalPrice) ? Number(totalPrice) : cart.items[existingItemIndex].price * weeks;
      }
    } else {
      // Add new item
      cart.items.push({
        bookId,
        title: (book as any).title || (book as any).name || 'Untitled',
        type,
        price,
        quantity,
        subtotal,
        image: (book as any).image || (book as any).photo || 'https://via.placeholder.com/300x400?text=Book',
        ...(type === 'rent' && typeof rentPeriod === 'number' ? { rentPeriod } : {}),
      });
    }

    // Recalculate total
    cart.totalAmount = cart.items.reduce((total: number, item: any) => total + item.subtotal, 0);
    
    await cart.save();

    return NextResponse.json(
      { 
        message: 'Item added to cart',
        cart,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Add to cart error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}