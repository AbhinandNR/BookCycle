import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Wallet from '@/models/Wallet';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await dbConnect();
    let wallet = await Wallet.findOne({ userId: decoded.userId });
    if (!wallet) {
      wallet = await Wallet.create({ userId: decoded.userId, balance: 0, transactions: [] });
    }
    return NextResponse.json({
      balance: wallet.balance,
      transactions: (wallet.transactions || []).sort((a: any, b: any) => b.date - a.date),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
