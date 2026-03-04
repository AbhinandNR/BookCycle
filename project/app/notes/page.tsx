'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Header from '@/components/navigation/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCart } from '@/hooks/CartContext';
import { useAuth } from '@/hooks/AuthContext';
import { ShoppingCart, Search } from 'lucide-react';

interface Note {
  _id: string;
  title: string;
  subject?: string;
  author?: string;
  description?: string;
  image?: string;
  priceBuy: number;
  rating?: number;
  reviews?: number;
  isAvailable?: boolean;
  category?: string; // for filtering if API supports categories
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const { addToCart } = useCart();
  const { user } = useAuth();

  const categories = useMemo(
    () => [
      { value: 'all', label: 'All Subjects' },
      { value: 'engineering', label: 'Engineering' },
      { value: 'medical', label: 'Medical' },
      { value: 'commerce', label: 'Commerce' },
      { value: 'science', label: 'Science' },
      { value: 'arts', label: 'Arts' },
      { value: 'cs', label: 'Computer Science' },
    ],
    []
  );

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '12',
        sort: sortBy,
        ...(category !== 'all' && { category }),
        ...(search && { search }),
      });

      const res = await fetch(`/api/notes?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch notes');
      const data = await res.json();
      setNotes(data.notes || []);
      setTotalPages(data.pagination?.pages || 1);
    } catch (e) {
      console.error('Error fetching notes:', e);
      setNotes([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, category, search, sortBy]);

  const handleBuy = async (note: Note) => {
    if (!user) {
      window.location.href = '/auth/login';
      return;
    }
    try {
      await addToCart(note._id, 'buy');
      // optionally show a toast
    } catch (e) {
      console.error('Error adding note to cart:', e);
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
              Buy Notes
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              High-quality notes across subjects. Study smarter with community-curated materials.
            </p>
            {/* CTA Buttons */}
            <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
              <Link
                href="/buy"
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-primary text-primary-foreground shadow transition transform duration-200 hover:shadow-lg hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                role="button"
              >
                Browse Collection
              </Link>
              <Link
                href="/sell-rent"
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl border border-input text-foreground bg-background shadow-sm transition transform duration-200 hover:shadow-lg hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                role="button"
              >
                Sell Your Books
              </Link>
            </div>
          </motion.div>

          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-8"
          >
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search notes, subjects..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 rounded-xl"
                />
              </div>

              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-full md:w-48 rounded-xl">
                  <SelectValue placeholder="Subject" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full md:w-48 rounded-xl">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </motion.div>

          {/* Notes Grid */}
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
              {notes.map((note, index) => (
                <motion.div
                  key={note._id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08, duration: 0.5 }}
                  whileHover={{ y: -8 }}
                  className="group"
                >
                  <Card className="overflow-hidden border-2 hover:border-primary/20 transition-all duration-300 shadow-lg hover:shadow-xl rounded-2xl h-full">
                    <div className="relative">
                      <img
                        src={note.image || 'https://via.placeholder.com/600x400?text=Notes'}
                        alt={note.title}
                        className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                        {note.subject && (
                          <Badge className="bg-indigo-100 text-indigo-800 border border-indigo-200">
                            {note.subject}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <CardContent className="p-6 flex flex-col h-full">
                      <h3 className="font-playfair text-lg font-semibold text-foreground mb-1 line-clamp-2">
                        {note.title}
                      </h3>
                      {(note.author || note.subject) && (
                        <p className="text-muted-foreground text-sm mb-3">
                          {note.author ? `by ${note.author}` : note.subject}
                        </p>
                      )}
                      {note.description && (
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {note.description}
                        </p>
                      )}

                      <div className="mt-auto">
                        <div className="flex items-center justify-between mb-4">
                          <div className="text-lg font-bold text-primary">₹{note.priceBuy}</div>
                        </div>
                        <Button
                          onClick={() => handleBuy(note)}
                          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
                          size="sm"
                        >
                          <ShoppingCart className="w-4 h-4 mr-1" />
                          Buy
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex justify-center mt-12 space-x-2"
            >
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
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
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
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
}
