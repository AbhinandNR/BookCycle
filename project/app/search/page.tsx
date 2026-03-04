"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import BookCard from "@/components/BookCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

type Book = {
  _id: string;
  name: string;
  title?: string;
  author?: string;
  genre: string;
  condition: "New" | "Like New" | "Good" | "Fair";
  price?: number;
  priceRent?: number;
  photo: string;
  rating?: number;
  reviews?: number;
  isAvailable?: boolean;
  category?: 'sell' | 'rent';
};

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = useMemo(() => searchParams.get("query") || "", [searchParams]);
  const [searchInput, setSearchInput] = useState(query);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Update search input when query changes
  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  // Handle search submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const searchQuery = searchInput.trim();
    if (searchQuery) {
      router.push(`/search?query=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Fetch search results
  useEffect(() => {
    let isMounted = true;
    
    const fetchSearchResults = async () => {
      if (!query) {
        if (isMounted) {
          setBooks([]);
          setLoading(false);
        }
        return;
      }
      
      if (isMounted) {
        setLoading(true);
        setError(null);
      }
      
      try {
        const response = await fetch(`/api/books?search=${encodeURIComponent(query)}`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (isMounted) {
          // Handle both array and paginated response formats
          const results = Array.isArray(data) ? data : (data.books || []);
          setBooks(results);
          
          if (results.length === 0) {
            setError('No books found matching your search.');
          }
        }
      } catch (err) {
        console.error('Search error:', err);
        if (isMounted) {
          setError('Failed to load search results. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchSearchResults();
    
    return () => {
      isMounted = false;
    };
  }, [query]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-6 text-center">Search Books</h1>
        
        {/* Search Form */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-2">
            <Input
              type="search"
              placeholder="Search by title, author, or genre..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={loading}>
              <Search className="w-4 h-4 mr-2" />
              {loading ? 'Searching...' : 'Search'}
            </Button>
          </div>
        </form>

        {/* Search Results */}
        {query && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">
              {loading ? 'Searching...' : `Results for "${query}"`}
            </h2>
            <p className="text-muted-foreground text-sm">
              {loading ? 'Please wait...' : `${books.length} books found`}
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 rounded-xl bg-muted/50 animate-pulse" />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            <p>{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-2 text-sm text-red-600 hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* No Results */}
        {!loading && !error && query && books.length === 0 && (
          <div className="text-center py-12 bg-muted/30 rounded-lg">
            <Search className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No books found</h3>
            <p className="text-muted-foreground">
              We couldn't find any books matching "{query}"
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Try different keywords or check back later for new additions.
            </p>
          </div>
        )}

        {/* Results Grid */}
        {!loading && !error && books.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
              <BookCard 
                key={book._id} 
                book={{
                  ...book,
                  // Ensure all required BookCard props are provided
                  title: book.title || book.name,
                  isAvailable: book.isAvailable !== false,
                  category: book.category || 'sell' // Default to 'sell' if not specified
                }} 
                showQuantityInput={false} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
