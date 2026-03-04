import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import Cart from '@/models/Cart';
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
    
    const orders = await Order.find({ userId: decoded.userId })
      .populate('items.bookId')
      .sort({ createdAt: -1 });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Orders fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const token = request.cookies.get('token')?.value;
    const decoded = token ? verifyToken(token) : null;

    const body = await request.json();
    const {
      items: bodyItems,
      cartItems,
      total: bodyTotal,
      paymentId: bodyPaymentId,
      guestEmail,
      shippingAddress,
      guestName,
      guestAddress,
      guestPhone,
    } = body || {};

    let items: any[] = [];
    let totalAmount = 0;
    let userId: string | null = decoded?.userId || null;

    if (userId) {
      // If authenticated and no items provided, pull from cart
      if (!Array.isArray(bodyItems) || bodyItems.length === 0) {
        const cart = await Cart.findOne({ userId });
        if (!cart || cart.items.length === 0) {
          return NextResponse.json(
            { error: 'Cart is empty' },
            { status: 400 }
          );
        }
        items = cart.items;
        totalAmount = cart.totalAmount;
      } else {
        items = bodyItems;
        totalAmount = typeof bodyTotal === 'number' ? bodyTotal : items.reduce((s, it) => s + (it.subtotal || 0), 0);
      }
    } else {
      // Guest checkout must provide items and total
      const incoming = Array.isArray(cartItems) && cartItems.length ? cartItems : bodyItems;
      if (!Array.isArray(incoming) || incoming.length === 0) {
        return NextResponse.json(
          { error: 'Items are required for guest checkout' },
          { status: 400 }
        );
      }
      items = incoming;
      totalAmount = typeof bodyTotal === 'number' ? bodyTotal : items.reduce((s, it) => s + (it.subtotal || 0), 0);
    }

    const paymentId = bodyPaymentId || `dummy_${Date.now()}`;

    // Normalize items to required fields
    const normalizedItems = items.map((it: any) => ({
      bookId: it.bookId || it.book?._id || it._id,
      title: it.title || it.name || 'Untitled',
      type: it.type === 'rent' ? 'rent' : 'buy',
      price: Number(it.price ?? 0),
      quantity: Number(it.quantity ?? 1),
      subtotal: Number(it.subtotal ?? ((Number(it.price ?? 0)) * Number(it.quantity ?? 1))),
    }));

    const computedTotal = normalizedItems.reduce((s: number, it: any) => s + (Number(it.subtotal) || 0), 0);
    const finalTotal = Number.isFinite(totalAmount) && totalAmount > 0 ? totalAmount : computedTotal;

    const order = await Order.create({
      ...(userId ? { userId } : {}),
      ...(!userId && guestEmail ? { guestEmail } : {}),
      ...(!userId && guestName ? { guestName } : {}),
      ...(!userId && guestAddress ? { guestAddress } : {}),
      ...(!userId && guestPhone ? { guestPhone } : {}),
      items: normalizedItems,
      totalAmount: finalTotal,
      paymentId,
      status: 'paid',
    });

    // Clear cart after successful order for authenticated users only
    if (userId) {
      await Cart.findOneAndUpdate(
        { userId },
        { items: [], totalAmount: 0 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Order created successfully',
        orderId: order._id,
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}