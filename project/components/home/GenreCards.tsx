'use client';

import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface Genre {
  id: string;
  name: string;
  description: string;
  image: string;
  bookCount: number;
  gradient: string;
}

const GenreCards = () => {
  const genres: Genre[] = [
    {
      id: 'fiction',
      name: 'Fiction',
      description: 'Escape into imaginary worlds',
      image: 'https://images.pexels.com/photos/1130980/pexels-photo-1130980.jpeg?auto=compress&cs=tinysrgb&w=600',
      bookCount: 2341,
      gradient: 'from-emerald-400/20 to-teal-600/20'
    },
    {
      id: 'non-fiction',
      name: 'Non-Fiction',
      description: 'Learn from real experiences',
      image: 'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=600',
      bookCount: 1876,
      gradient: 'from-blue-400/20 to-indigo-600/20'
    },
    {
      id: 'mystery',
      name: 'Mystery',
      description: 'Unravel thrilling puzzles',
      image: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=600',
      bookCount: 934,
      gradient: 'from-purple-400/20 to-violet-600/20'
    },
    {
      id: 'sci-fi',
      name: 'Sci-Fi',
      description: 'Future worlds await',
      image: 'https://images.pexels.com/photos/1130641/pexels-photo-1130641.jpeg?auto=compress&cs=tinysrgb&w=600',
      bookCount: 1245,
      gradient: 'from-cyan-400/20 to-blue-600/20'
    },
    {
      id: 'fantasy',
      name: 'Fantasy',
      description: 'Magic realms and adventures',
      image: 'https://images.pexels.com/photos/1130623/pexels-photo-1130623.jpeg?auto=compress&cs=tinysrgb&w=600',
      bookCount: 1567,
      gradient: 'from-amber-400/20 to-orange-600/20'
    },
    {
      id: 'textbooks',
      name: 'Textbooks',
      description: 'Academic resources',
      image: 'https://images.pexels.com/photos/301920/pexels-photo-301920.jpeg?auto=compress&cs=tinysrgb&w=600',
      bookCount: 3421,
      gradient: 'from-green-400/20 to-emerald-600/20'
    }
  ];

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-foreground mb-4">
            Browse by Genre
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Find your next great read from our carefully curated collection across all genres
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {genres.map((genre, index) => (
            <motion.div
              key={genre.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              whileHover={{ y: -8 }}
              className="group"
            >
              <Card className="overflow-hidden border-2 hover:border-primary/20 transition-all duration-300 shadow-lg hover:shadow-xl rounded-2xl h-full">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={genre.image}
                    alt={genre.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-br ${genre.gradient} opacity-80`}></div>
                  <div className="absolute inset-0 bg-black/20"></div>
                  
                  {/* Content overlay */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-between">
                    <div className="text-right">
                      <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-sm font-medium text-foreground">
                        {genre.bookCount.toLocaleString()} books
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-playfair text-2xl md:text-3xl font-bold text-white mb-2">
                        {genre.name}
                      </h3>
                      <p className="text-white/90 text-sm mb-4">
                        {genre.description}
                      </p>
                      
                      <Link href={`/genres/${genre.id}`}>
                        <Button 
                          className="bg-white text-black hover:bg-gray-100 rounded-xl font-medium transform transition-all duration-200 group-hover:scale-105"
                          size="sm"
                        >
                          Browse {genre.name}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Call to action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-center mt-16"
        >
          <Link href="/genres">
            <Button
              size="lg"
              variant="outline"
              className="rounded-2xl px-8 py-6 text-lg font-semibold border-2 hover:bg-primary hover:text-primary-foreground"
            >
              Explore All Genres
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default GenreCards;