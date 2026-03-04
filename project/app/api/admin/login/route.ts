import { NextResponse } from 'next/server';
import { compare } from 'bcryptjs';
import { signIn } from 'next-auth/react';
import Admin from '../../../../../models/Admin';
import User from '../../../../../models/User';
import dbConnect from '../../../../../lib/mongodb';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    await dbConnect();
    
    // First check if the user exists in the Admin collection
    let user = await Admin.findOne({ email });
    let isAdmin = true;
    
    // If not in Admin collection, check User collection
    if (!user) {
      user = await User.findOne({ email });
      isAdmin = false;
      
      if (!user) {
        return NextResponse.json(
          { error: 'No user found with this email' },
          { status: 401 }
        );
      }
      
      // Check if user has admin role in User collection
      if (user.role !== 'admin' && user.role !== 'superadmin') {
        return NextResponse.json(
          { error: 'Insufficient permissions. Admin access required.' },
          { status: 403 }
        );
      }
    }

    // Verify password
    const isPasswordValid = await compare(password, user.password);
    
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401 }
      );
    }

    // Create session with role
    await signIn('credentials', {
      email: user.email,
      password: user.password,
      role: isAdmin ? 'admin' : user.role,
      redirect: false,
    });

    return NextResponse.json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: isAdmin ? 'admin' : user.role,
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
