'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/navigation/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCart } from '@/hooks/CartContext';
import { useAuth } from '@/hooks/AuthContext';
import { ShoppingCart, Heart, Star, Search, Filter } from 'lucide-react';
import Link from 'next/link';
import BookCard from '@/components/BookCard';

interface Book {
  _id: string;
  name: string;
  title?: string;
  author?: string;
  description?: string;
  category: 'sell' | 'rent';
  genre: string;
  condition: string;
  price: number;
  photo: string;
  rating: number;
  reviews: number;
  isAvailable: boolean;
  ownerId: string;
}

const BuyPage = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('sell');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [buyQuantities, setBuyQuantities] = useState<Record<string, number>>({});
  
  const { addToCart } = useCart();
  const { user } = useAuth();

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'fiction', label: 'Fiction' },
    { value: 'non-fiction', label: 'Non-Fiction' },
    { value: 'mystery', label: 'Mystery' },
    { value: 'sci-fi', label: 'Sci-Fi' },
    { value: 'fantasy', label: 'Fantasy' },
    { value: 'textbooks', label: 'Textbooks' },
    { value: 'romance', label: 'Romance' },
    { value: 'biography', label: 'Biography' },
  ];

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '12',
        category: 'sell',
        ...(search && { search }),
      });

      const response = await fetch(`/api/books?${params}`);
      if (response.ok) {
        const data = await response.json();
        if (data && Array.isArray(data.books)) {
          setBooks(data.books);
          setTotalPages(data.totalPages || 1);
        } else {
          // Fallback for old API format
          setBooks(Array.isArray(data) ? data : []);
          setTotalPages(Math.ceil((Array.isArray(data) ? data.length : 0) / 12));
        }
      } else {
        setBooks([]);
        setTotalPages(1);
      }
    } catch (error) {
      console.error('Error fetching books:', error);
      setBooks([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [page, search]); // Removed category from deps as it's not used in fetchBooks

  const handleAddToCart = async (book: Book, type: 'buy' | 'rent', quantity?: number) => {
    if (!user) {
      // Redirect to login
      window.location.href = '/auth/login';
      return;
    }

    try {
      const qty = type === 'buy' ? Math.max(1, quantity ?? buyQuantities[book._id] ?? 1) : 1;
      await addToCart(book._id, type, qty);
      // Show success message (you can add a toast here)
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'New': return 'bg-green-100 text-green-800 border-green-200';
      case 'Like New': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Good': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Fair': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="font-playfair text-4xl md:text-5xl font-bold text-foreground mb-4">
              Buy Books
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover quality used books at unbeatable prices. Build your library sustainably.
            </p>
          </motion.div>

          {/* Filters (Search only) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-8"
          >
            <div className="flex gap-4 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search books, authors..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 rounded-xl"
                />
              </div>
            </div>
          </motion.div>

          {/* Books Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 h-64 rounded-2xl mb-4"></div>
                  <div className="bg-gray-200 h-4 rounded mb-2"></div>
                  <div className="bg-gray-200 h-4 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {Array.isArray(books) && books.map((book) => (
                <BookCard key={book._id} book={book as any} showQuantityInput />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex justify-center mt-12 space-x-2"
            >
              <Button
                variant="outline"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="rounded-xl"
              >
                Previous
              </Button>
              
              {[...Array(totalPages)].map((_, i) => (
                <Button
                  key={i + 1}
                  variant={page === i + 1 ? 'default' : 'outline'}
                  onClick={() => setPage(i + 1)}
                  className="rounded-xl"
                >
                  {i + 1}
                </Button>
              ))}
              
              <Button
                variant="outline"
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
                className="rounded-xl"
              >
                Next
              </Button>
            </motion.div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default BuyPage;