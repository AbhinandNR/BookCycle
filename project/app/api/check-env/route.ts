import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Check if environment variable exists
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      return NextResponse.json({
        success: false,
        error: 'MONGODB_URI not found in environment variables',
        envStatus: 'missing'
      }, { status: 500 });
    }

    // Check if it's a valid MongoDB connection string format
    const isValidFormat = mongoUri.includes('mongodb://') || mongoUri.includes('mongodb+srv://');

    if (!isValidFormat) {
      return NextResponse.json({
        success: false,
        error: 'MONGODB_URI is not in correct format',
        envStatus: 'invalid_format',
        uriLength: mongoUri.length
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Environment variables are configured correctly',
      envStatus: 'valid',
      uriLength: mongoUri.length
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Error checking environment variables',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
