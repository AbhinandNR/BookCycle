"use client";
import { useEffect, useState } from 'react';
import Header from '@/components/navigation/Header';
import Footer from '@/components/Footer';
// Custom card layout for rent cards to keep rent-specific controls inside the card
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShoppingCart, Star } from 'lucide-react';
import { useCart } from '@/hooks/CartContext';
import { useAuth } from '@/hooks/AuthContext';

type RentBook = {
  _id: string;
  name: string;
  title?: string;
  author?: string;
  description?: string;
  category: 'sell' | 'rent';
  genre: string;
  condition: 'New' | 'Like New' | 'Good' | 'Fair';
  price: number;
  photo: string;
  ownerId?: string | { _id: string; name?: string; email?: string };
  isAvailable?: boolean;
  rating?: number;
  reviews?: number;
  createdAt?: string;
  updatedAt?: string;
};

export default function RentPage() {
  const [books, setBooks] = useState<RentBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rentPeriods, setRentPeriods] = useState<Record<string, number>>({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { addToCart } = useCart();
  const { user } = useAuth();

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '12',
        category: 'rent',
      });

      const res = await fetch(`/api/books?${params}`, { 
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch books');
      }
      
      const data = await res.json();
      
      if (data && Array.isArray(data.books)) {
        // Ensure all required fields are present
        const validBooks = data.books.filter((book: any) => 
          book._id && book.name && book.genre && book.condition && book.price && book.photo
        ) as RentBook[];
        
        setBooks(validBooks);
        setTotalPages(data.totalPages || 1);
      } else {
        // Fallback for old API format
        const booksData = Array.isArray(data) ? data : [];
        const validBooks = booksData.filter((book: any) => 
          book._id && book.name && book.genre && book.condition && book.price && book.photo
        ) as RentBook[];
        
        setBooks(validBooks);
        setTotalPages(1);
      }
      setError(null);
    } catch (e: any) {
      console.error('Error fetching books:', e);
      setError(e.message || 'Something went wrong');
      setBooks([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [page]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-foreground mb-1">Rent Books</h1>
            <p className="text-muted-foreground">Discover and rent books for your reading journey</p>
          </div>

          {loading && books.length === 0 ? (
            <div className="text-center py-10 text-foreground">Loading...</div>
          ) : error ? (
            <div className="text-center py-10 text-red-600">{error}</div>
          ) : books.length === 0 ? (
            <div className="text-center py-10 text-foreground">No books available for rent right now.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {books.map((book) => {
                // Skip rendering if book is not available
                if (book.isAvailable === false) return null;
                
                const weeks = rentPeriods[book._id] ?? 1;
                const weeklyPrice = typeof book.price === 'number' ? Math.round(book.price * 0.05) : 0;
                const totalRent = weeklyPrice * weeks;
                
                const handleRent = async () => {
                  if (!user) {
                    window.location.href = '/auth/login';
                    return;
                  }
                  try {
                    await addToCart(book._id, 'rent', 1, weeks, totalRent);
                    // Optional: Show success message
                  } catch (error) {
                    console.error('Error adding to cart:', error);
                    // Optional: Show error message
                  }
                };
                
                const author = book.author || 'Unknown';
                const name = book.name || book.title || 'Untitled Book';
                const photo = book.photo || '/placeholder-book.jpg';
                const condition = book.condition || 'Good';
                const rating = book.rating || 0;
                const reviews = book.reviews || 0;
                
                const conditionColor = (c: string) => {
                  switch (c) {
                    case 'New': return 'bg-green-100 text-green-800 border-green-200';
                    case 'Like New': return 'bg-blue-100 text-blue-800 border-blue-200';
                    case 'Fair': return 'bg-orange-100 text-orange-800 border-orange-200';
                    default: return 'bg-gray-100 text-gray-800 border-gray-200';
                  }
                };
                return (
                  <Card key={book._id} className="overflow-hidden border-2 hover:border-primary/20 transition-all duration-300 shadow-lg hover:shadow-xl rounded-2xl h-full min-h-[500px] flex flex-col">
                    <div className="relative">
                      <img
                        src={photo}
                        alt={name}
                        className="w-full h-64 object-cover transition-transform duration-300 hover:scale-105"
                        onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder-book.jpg'; }}
                      />
                      <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                        <Badge className={`${conditionColor(condition)} border`}>{condition}</Badge>
                      </div>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full flex-1">
                      <h3 className="font-playfair text-lg font-semibold text-foreground mb-1 line-clamp-2">
                        {name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">by {author}</p>

                      <div className="mb-4">
                        <div className="text-sm text-muted-foreground mb-1">
                          Original Price: <span className="font-medium text-foreground">₹{typeof book.price === 'number' ? book.price.toLocaleString() : 'N/A'}</span>
                        </div>
                        <div className="text-lg font-bold text-primary">
                          Weekly Rent: ₹{weeklyPrice > 0 ? weeklyPrice.toLocaleString() : 'N/A'}
                        </div>
                      </div>

                      <div className="mt-auto pt-2">
                        <div className="flex flex-col gap-3">
                          <div className="min-w-[160px]">
                            <Select
                              value={String(weeks)}
                              onValueChange={(val) => setRentPeriods((prev) => ({ ...prev, [book._id]: parseInt(val, 10) }))}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select rental period" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1">1 week</SelectItem>
                                <SelectItem value="2">2 weeks</SelectItem>
                                <SelectItem value="3">3 weeks</SelectItem>
                                <SelectItem value="4">4 weeks</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">By:</span> {typeof book.ownerId === 'string' ? book.ownerId : book.ownerId?.name || 'Unknown'}
                          </div>
                          
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">Genre:</span> {book.genre}
                          </div>
                          
                          {book.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {book.description}
                            </p>
                          )}
                          
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                              />
                            ))}
                            <span className="text-xs text-muted-foreground ml-1">
                              ({reviews} {reviews === 1 ? 'review' : 'reviews'})
                            </span>
                          </div>
                          
                          <Button
                            onClick={handleRent}
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl mt-2"
                          >
                            <ShoppingCart className="w-4 h-4 mr-2" />
                            Rent for ₹{totalRent}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex justify-center gap-2 flex-wrap">
              <Button
                variant="outline"
                onClick={() => setPage(p => Math.max(1, p - 1))}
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
                onClick={() => setPage(p => p + 1)}
                disabled={page === totalPages}
                className="rounded-xl"
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
