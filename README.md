# Book Trading Platform

## Project Overview
A modern web application for buying, selling, and renting books. The platform provides a seamless experience for users to list, discover, and transact books with ease.

### Key Features
- **User Authentication**: Secure signup and login with NextAuth
- **Book Listings**: Browse, search, and filter books by category, genre, and availability
- **Shopping Cart**: Add books to cart and proceed to checkout
- **Order Management**: Track purchase and rental history
- **Responsive Design**: Optimized for desktop and mobile devices

## Tech Stack
- **Frontend**: Next.js 13, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui, Radix UI
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js
- **File Storage**: Cloudinary
- **Form Handling**: React Hook Form with Zod validation

## Problem Statement
1. **Market Gap**: No unified platform for both buying/selling and renting books
2. **Accessibility**: Difficulty in finding affordable textbooks and reference materials
3. **Fragmented Experience**: Existing solutions lack integrated sell and rent features

## Objectives
- Create a secure, responsive book trading platform
- Provide flexible options to buy, sell, and rent books
- Implement intuitive search and filtering capabilities
- Ensure smooth user experience from browsing to checkout

## System Architecture
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│             │     │             │     │             │
│   Client    │<--->│  Next.js    │<--->│  MongoDB    │
│  (Browser)  │     │  API Routes │     │  Database   │
│             │     │             │     │             │
└──────┬──────┘     └──────┬──────┘     └─────────────┘
       │                   │
       │                   │
       ▼                   ▼
┌─────────────┐     ┌─────────────┐
│  Cloudinary  │     │  NextAuth   │
│ (Image Host) │     │ (Auth)      │
└─────────────┘     └─────────────┘
```

## Database Schema

### Users
```typescript
{
  _id: ObjectId,
  name: string,
  email: string,
  passwordHash: string,
  role: 'user' | 'admin',
  createdAt: Date,
  updatedAt: Date
}
```

### Books
```typescript
{
  _id: ObjectId,
  title: string,
  author: string,
  description: string,
  genre: string,
  price: number,
  category: 'sell' | 'rent',
  condition: 'New' | 'Like New' | 'Good' | 'Fair',
  imageUrl: string,
  ownerId: ObjectId,
  isAvailable: boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Orders
```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  bookId: ObjectId,
  type: 'purchase' | 'rental',
  status: 'pending' | 'completed' | 'cancelled',
  total: number,
  rentPeriod?: number, // in weeks
  createdAt: Date,
  updatedAt: Date
}
```

### Cart
```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  items: [
    {
      bookId: ObjectId,
      quantity: number,
      rentPeriod?: number
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

## Implementation Progress

### Completed Features
- [x] User authentication system
- [x] Book listing and management
- [x] Search and filter functionality
- [x] Shopping cart system
- [x] Basic order management
- [x] Responsive UI with Tailwind CSS

### In Progress
- [ ] Order checkout flow
- [ ] Payment integration
- [ ] User reviews and ratings
- [ ] Advanced search filters

## Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB Atlas account or local MongoDB instance
- Cloudinary account (for image uploads)

### Installation
1. Clone the repository
   ```bash
   git clone https://github.com/AbhinandNR/BookCycle.git
   cd project
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Set up environment variables
   Create a `.env.local` file in the project root:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   NEXTAUTH_SECRET=your_nextauth_secret
   NEXTAUTH_URL=http://localhost:3000
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```

4. Run the development server
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment (Vercel)

This project is fully configured for deployment on Vercel. 

1. Push your code to GitHub.
2. Import the repository in Vercel.
3. **Important:** In your Vercel project settings, set the **Root Directory** to `project`.
4. Add the environment variables from your `.env.local` to Vercel's Environment Variables settings.
5. Click **Deploy**.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - User login
- `GET /api/auth/session` - Get current session

### Books
- `GET /api/books` - Get all books (with filters)
- `GET /api/books/:id` - Get book by ID
- `POST /api/books` - Create a new book listing (protected)
- `PUT /api/books/:id` - Update book (protected)
- `DELETE /api/books/:id` - Delete book (protected)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:itemId` - Update cart item
- `DELETE /api/cart/:itemId` - Remove item from cart

### Orders
- `GET /api/orders` - Get user's orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order details

## Contributing
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Roadmap
- [ ] Implement payment gateway integration
- [ ] Add book review and rating system
- [ ] Set up email notifications
- [ ] Implement admin dashboard
- [ ] Add wishlist functionality
- [ ] Set up automated testing

## License
Distributed under the MIT License.
