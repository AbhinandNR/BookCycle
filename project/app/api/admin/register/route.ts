import { NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import Admin from '@/models/Admin';
import dbConnect from '@/lib/mongodb';

export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json();
    
    // Validate input
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      );
    }

    await dbConnect();
    
    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email });
    
    if (existingAdmin) {
      return NextResponse.json(
        { error: 'Admin with this email already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hash(password, 12);
    
    // Create new admin
    const admin = new Admin({
      email,
      password: hashedPassword,
      name,
      role: 'admin',
    });
    
    await admin.save();

    return NextResponse.json({
      id: admin._id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });
  } catch (error) {
    console.error('Admin registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
