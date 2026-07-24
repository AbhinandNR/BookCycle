import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';

export async function GET() {
  try {
    console.log('🔵 [Test] Connecting to database...');
    await dbConnect();
    console.log('🟢 [Test] Successfully connected to database');
    
    return NextResponse.json({
      success: true,
      message: 'Successfully connected to the database!',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('🔴 [Test] Database connection error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to connect to the database',
        details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : String(error)) : undefined
      },
      { status: 500 }
    );
  }
}
