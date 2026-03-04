'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Header from '@/components/navigation/Header';
// Footer intentionally not used on genres pages per UI rules
import { BookOpen, GraduationCap, Brain, Code, Atom, BookMarked, History, Heart, Award, Globe, Briefcase } from 'lucide-react';

interface Genre {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  bgColor: string;
  textColor: string;
  bookCount: number;
}

const baseGenres: Omit<Genre, 'bookCount'>[] = [
  {
    id: 'fiction',
    name: 'Fiction',
    description: 'Explore imaginative stories and novels',
    icon: <BookOpen className="w-6 h-6" />,
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-700',
    
  },
  {
    id: 'academic',
    name: 'Academic',
    description: 'Textbooks and reference materials',
    icon: <GraduationCap className="w-6 h-6" />,
    bgColor: 'bg-green-100',
    textColor: 'text-green-700',
    
  },
  {
    id: 'science',
    name: 'Science',
    description: 'Discover the wonders of science',
    icon: <Atom className="w-6 h-6" />,
    bgColor: 'bg-purple-100',
    textColor: 'text-purple-700',
    
  },
  {
    id: 'technology',
    name: 'Technology',
    description: 'Programming and tech innovations',
    icon: <Code className="w-6 h-6" />,
    bgColor: 'bg-amber-100',
    textColor: 'text-amber-700',
    
  },
  {
    id: 'history',
    name: 'History',
    description: 'Journey through time',
    icon: <History className="w-6 h-6" />,
    bgColor: 'bg-rose-100',
    textColor: 'text-rose-700',
    
  },
  {
    id: 'biography',
    name: 'Biography',
    description: 'Inspiring life stories',
    icon: <BookMarked className="w-6 h-6" />,
    bgColor: 'bg-emerald-100',
    textColor: 'text-emerald-700',
    
  },
  {
    id: 'self-help',
    name: 'Self-Help',
    description: 'Personal growth and development',
    icon: <Brain className="w-6 h-6" />,
    bgColor: 'bg-indigo-100',
    textColor: 'text-indigo-700',
    
  },
  {
    id: 'business',
    name: 'Business',
    description: 'Entrepreneurship and management',
    icon: <Briefcase className="w-6 h-6" />,
    bgColor: 'bg-cyan-100',
    textColor: 'text-cyan-700',
    
  }
];

export default function GenresPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [filteredGenres, setFilteredGenres] = useState<Genre[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // Load counts from API
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/genres');
        if (res.ok) {
          const data = await res.json();
          const map: Record<string, number> = {};
          (data.genres || []).forEach((g: { genre: string; count: number }) => {
            map[g.genre.toLowerCase()] = g.count;
          });
          setCounts(map);
        }
      } catch (e) {
        console.error('Failed to load genre counts', e);
      }
    })();
  }, []);

  // Compose genres with counts
  const genres: Genre[] = baseGenres.map((g) => ({
    ...g,
    bookCount: counts[g.id.toLowerCase()] ?? 0,
  }));

  // Debounce search to avoid too many re-renders
  useEffect(() => {
    const searchGenres = () => {
      if (searchQuery.trim() === '') {
        setFilteredGenres(genres);
        setIsSearching(false);
        setShowResults(false);
        return;
      }

      setIsSearching(true);
      const query = searchQuery.toLowerCase().trim();
      
      // Simulate API call delay
      const timer = setTimeout(() => {
        const results = genres.filter(
          (genre) =>
            genre.name.toLowerCase().includes(query) ||
            genre.description.toLowerCase().includes(query) ||
            genre.id.toLowerCase().includes(query) ||
            genre.name.toLowerCase().split(' ').some(word => word.startsWith(query))
        );
        
        setFilteredGenres(results);
        setShowResults(true);
        setIsSearching(false);
      }, 300);

      return () => clearTimeout(timer);
    };

    searchGenres();
  }, [searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-grow">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl font-bold mb-4">Explore by Genre</h1>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Discover books from various categories and find your next great read
            </p>
            <div className="max-w-2xl mx-auto">
              <div className="relative w-full max-w-2xl mx-auto">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search genres by name or description..."
                    className="w-full px-6 py-3 pr-12 rounded-full bg-background text-foreground border border-input focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent shadow-sm"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowResults(true);
                    }}
                    onFocus={() => searchQuery && setShowResults(true)}
                    onBlur={() => setTimeout(() => setShowResults(false), 200)}
                    aria-label="Search genres"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {isSearching ? (
                      <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 text-muted-foreground"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    )}
                  </div>
                </div>
                
                {/* Search Results Dropdown */}
                {showResults && searchQuery && (
                  <div className="absolute left-0 right-0 mt-2 bg-popover border rounded-xl shadow-lg z-10 overflow-hidden">
                    {filteredGenres.length > 0 ? (
                      <div className="max-h-80 overflow-y-auto">
                        {filteredGenres.map((genre) => (
                          <Link
                            key={genre.id}
                            href={`/genres/${genre.id}`}
                            className="flex items-center p-4 hover:bg-accent hover:text-accent-foreground transition-colors border-b last:border-b-0"
                            onClick={() => {
                              setSearchQuery('');
                              setShowResults(false);
                            }}
                          >
                            <div className={`${genre.bgColor} ${genre.textColor} w-10 h-10 rounded-full flex items-center justify-center mr-3`}>
                              {genre.icon}
                            </div>
                            <div>
                              <div className="font-medium">{genre.name}</div>
                              <div className="text-sm text-muted-foreground line-clamp-1">{genre.description}</div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : !isSearching ? (
                      <div className="p-4 text-center text-muted-foreground">
                        No genres found matching "{searchQuery}"
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Genres Grid */}
        <div className="container mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold mb-8">All Genres</h2>
          
          {filteredGenres.length === 0 && searchQuery ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground">
                <p className="text-lg font-medium mb-2">No genres found</p>
                <p>Try a different search term or browse our categories below</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredGenres.map((genre, index) => (
                <motion.div
                  key={genre.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="h-full"
                >
                  <Link href={`/genres/${genre.id}`} className="block h-full">
                    <div className={`${genre.bgColor} p-6 rounded-xl h-full transition-transform hover:scale-105 cursor-pointer`}>
                      <div className={`w-12 h-12 ${genre.textColor} rounded-full flex items-center justify-center mb-4`}>
                        {genre.icon}
                      </div>
                      <h3 className="text-xl font-bold mb-2">{genre.name}</h3>
                      <p className="text-muted-foreground mb-3">{genre.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {genre.bookCount.toLocaleString()} books
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Academic Focus Section */}
        <div className="bg-muted/50 py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Academic Resources</h2>
              <p className="text-muted-foreground max-w-3xl mx-auto">
                Explore our extensive collection of academic books, research papers, and reference materials across various disciplines.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { name: 'Engineering', count: 342 },
                { name: 'Medicine', count: 287 },
                { name: 'Computer Science', count: 412 },
                { name: 'Mathematics', count: 376 },
              ].map((subject, index) => (
                <div key={index} className="bg-card p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary mr-3">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-lg">{subject.name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">{subject.count} titles available</p>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link href="/genres/academic">
                <button className="px-6 py-3 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors font-medium">
                  Browse All Academic Books
                </button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
