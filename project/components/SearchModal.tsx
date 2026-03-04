'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search as SearchIcon, BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Mock data for search results
const searchResults = [
  { id: '1', title: 'Fiction', type: 'genre', description: 'Explore fictional stories', icon: <BookOpen className="w-4 h-4" /> },
  { id: '2', title: 'Science', type: 'genre', description: 'Scientific books and journals', icon: <BookOpen className="w-4 h-4" /> },
  { id: '3', title: 'Business', type: 'genre', description: 'Business and entrepreneurship', icon: <BookOpen className="w-4 h-4" /> },
  { id: '4', title: 'The Great Gatsby', type: 'book', description: 'By F. Scott Fitzgerald', icon: <BookOpen className="w-4 h-4" /> },
  { id: '5', title: 'Atomic Habits', type: 'book', description: 'By James Clear', icon: <BookOpen className="w-4 h-4" /> },
];

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<typeof searchResults>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Close modal when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      inputRef.current?.focus();
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Handle search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(() => {
      const filtered = searchResults.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.description.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Handle keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleResultClick = (result: typeof searchResults[0]) => {
    const path = result.type === 'genre' ? `/genres/${result.id}` : `/books/${result.id}`;
    router.push(path);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
          aria-hidden="true"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="inline-block align-bottom bg-background rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full"
          role="dialog"
          aria-modal="true"
          aria-labelledby="search-modal-title"
          ref={searchRef}
        >
          <div className="bg-background px-4 pt-5 pb-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 id="search-modal-title" className="text-lg font-medium text-foreground">
                Search Books & Genres
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-muted-foreground hover:text-foreground focus:outline-none"
                aria-label="Close search"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              className="relative"
              onSubmit={(e) => {
                e.preventDefault();
                const q = query.trim();
                if (!q) return;
                router.push(`/search?query=${encodeURIComponent(q)}`);
                onClose();
              }}
              role="search"
              aria-label="Site search"
            >
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon className="h-5 w-5 text-muted-foreground" />
              </div>
              <input
                ref={inputRef}
                type="search"
                className="block w-full pl-10 pr-3 py-3 border border-input bg-transparent rounded-md text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Search books..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
                aria-label="Search"
              />
              {/* Invisible submit for Enter key */}
              <button type="submit" className="hidden" aria-hidden="true" />
            </form>

            {/* Search Results */}
            {query && (
              <div className="mt-4 max-h-96 overflow-y-auto">
                {results.length > 0 ? (
                  <ul className="divide-y divide-border">
                    {results.map((result) => (
                      <li key={`${result.type}-${result.id}`}>
                        <button
                          onClick={() => handleResultClick(result)}
                          className="w-full text-left p-3 hover:bg-accent/50 rounded-md transition-colors flex items-start"
                        >
                          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mr-3">
                            {result.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {result.title}
                            </p>
                            <p className="text-sm text-muted-foreground truncate">
                              {result.description}
                            </p>
                          </div>
                          <div className="ml-2 flex-shrink-0">
                            <span className="text-xs text-muted-foreground capitalize">
                              {result.type}
                            </span>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : query ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No results found for "{query}"</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Try different keywords or check back later
                    </p>
                  </div>
                ) : null}
              </div>
            )}

            {/* Popular Searches */}
            {!query && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">
                  Popular Searches
                </h3>
                <div className="flex flex-wrap gap-2">
                  {['Fiction', 'Science', 'Business', 'Romance', 'Technology'].map((term) => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="px-3 py-1.5 text-sm rounded-full bg-accent text-accent-foreground hover:bg-accent/80 transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
