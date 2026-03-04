import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { verifyPassword, generateToken } from '@/lib/auth';

// Enable debug logging
const debug = process.env.NODE_ENV !== 'production';

export async function POST(request: NextRequest) {
  try {
    if (debug) console.log('Connecting to database...');
    
    try {
      await dbConnect();
      if (debug) console.log('Database connected successfully');
    } catch (dbError) {
      console.error('Database connection error:', dbError);
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      );
    }
    
    let email, password;
    try {
      const body = await request.json();
      if (debug) console.log('Login request body:', JSON.stringify({ email: body.email, password: '[REDACTED]' }, null, 2));
      
      email = body.email;
      password = body.password;
      
      if (!email || !password) {
        throw new Error('Missing email or password');
      }
    } catch (error) {
      console.error('Error parsing request:', error);
      return NextResponse.json(
        { error: 'Invalid request. Please provide email and password.' },
        { status: 400 }
      );
    }

    // Find user
    if (debug) console.log('Looking up user:', email);
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      if (debug) console.log('User not found:', email);
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Verify password
    if (debug) console.log('Verifying password...');
    try {
      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        if (debug) console.log('Invalid password for user:', email);
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }
    } catch (error) {
      console.error('Error verifying password:', error);
      return NextResponse.json(
        { error: 'Authentication error' },
        { status: 500 }
      );
    }

    // Generate token
    if (debug) console.log('Generating JWT token...');
    let token;
    try {
      token = generateToken(user._id.toString());
    } catch (tokenError) {
      console.error('Error generating token:', tokenError);
      return NextResponse.json(
        { error: 'Error during authentication' },
        { status: 500 }
      );
    }

    // Create user data for response (exclude sensitive info)
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    if (debug) console.log('Login successful for user:', userData.email);

    // Create response
    const response = NextResponse.json(
      { 
        message: 'Login successful',
        user: userData
      },
      { status: 200 }
    );

    // Set cookie
    const isProduction = process.env.NODE_ENV === 'production';
    if (debug) console.log(`Setting ${isProduction ? 'secure' : 'non-secure'} cookie`);
    
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax', // Changed from 'strict' to 'lax' to allow navigation
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}