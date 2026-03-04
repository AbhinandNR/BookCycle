'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Heart, Star } from 'lucide-react';
import { useState } from 'react';

interface Book {
  id: string;
  title: string;
  author: string;
  image: string;
  buyPrice: number;
  rentPrice: number;
  condition: 'New' | 'Like New' | 'Good' | 'Fair';
  rating: number;
  reviews: number;
}

const FeaturedBooks = () => {
  const [hoveredBook, setHoveredBook] = useState<string | null>(null);

  const books: Book[] = [
    // {
    //   id: '1',
    //   title: 'The Midnight Library',
    //   author: 'Matt Haig',
    //   image: 'https://images.pexels.com/photos/1130980/pexels-photo-1130980.jpeg?auto=compress&cs=tinysrgb&w=400',
    //   buyPrice: 599,
    //   rentPrice: 99,
    //   condition: 'Like New',
    //   rating: 4.5,
    //   reviews: 234
    // },
    // {
    //   id: '2',
    //   title: 'Atomic Habits',
    //   author: 'James Clear',
    //   image: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=400',
    //   buyPrice: 799,
    //   rentPrice: 149,
    //   condition: 'Good',
    //   rating: 4.8,
    //   reviews: 512
    // },
    // {
    //   id: '3',
    //   title: 'The Psychology of Money',
    //   author: 'Morgan Housel',
    //   image: 'https://images.pexels.com/photos/1130641/pexels-photo-1130641.jpeg?auto=compress&cs=tinysrgb&w=400',
    //   buyPrice: 699,
    //   rentPrice: 129,
    //   condition: 'Like New',
    //   rating: 4.6,
    //   reviews: 189
    // },
    // {
    //   id: '4',
    //   title: 'Dune',
    //   author: 'Frank Herbert',
    //   image: 'https://images.pexels.com/photos/1130623/pexels-photo-1130623.jpeg?auto=compress&cs=tinysrgb&w=400',
    //   buyPrice: 899,
    //   rentPrice: 179,
    //   condition: 'Good',
    //   rating: 4.7,
    //   reviews: 876
    // }
  ];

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
    <section className="py-20 bg-gradient-to-br from-background to-accent/20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-foreground mb-4">
            Explore Books
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover handpicked books from our community. Quality reads at incredible prices.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {books.map((book, index) => (
            <motion.div
              key={book.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              whileHover={{ y: -8 }}
              onHoverStart={() => setHoveredBook(book.id)}
              onHoverEnd={() => setHoveredBook(null)}
            >
              <Card className="overflow-hidden border-2 hover:border-primary/20 transition-all duration-300 shadow-lg hover:shadow-xl rounded-2xl">
                <div className="relative">
                  <img
                    src={book.image}
                    alt={book.title}
                    className="w-full h-64 object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                    <Badge className={`${getConditionColor(book.condition)} border`}>
                      {book.condition}
                    </Badge>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="bg-white/80 backdrop-blur-sm rounded-full p-2 hover:bg-white transition-colors"
                    >
                      <Heart className="w-4 h-4 text-muted-foreground hover:text-red-500 transition-colors" />
                    </motion.button>
                  </div>
                  
                  {hoveredBook === book.id && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 bg-black/40 flex items-center justify-center"
                    >
                      <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className="flex space-x-2"
                      >
                        <Button size="sm" className="bg-white text-black hover:bg-gray-100">
                          Buy ₹{book.buyPrice}
                        </Button>
                        <Button size="sm" variant="outline" className="bg-white/20 text-white border-white hover:bg-white/30">
                          Rent ₹{book.rentPrice}
                        </Button>
                      </motion.div>
                    </motion.div>
                  )}
                </div>
                
                <CardContent className="p-6">
                  <div className="flex items-center space-x-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(book.rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="text-sm text-muted-foreground ml-2">
                      ({book.reviews})
                    </span>
                  </div>
                  
                  <h3 className="font-playfair text-lg font-semibold text-foreground mb-1 line-clamp-2">
                    {book.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">by {book.author}</p>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-lg font-bold text-primary">₹{book.buyPrice}</div>
                      <div className="text-sm text-muted-foreground">Rent: ₹{book.rentPrice}</div>
                    </div>
                    <Button
                      size="sm"
                      className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center mt-12"
        >
          <Link href="/buy" className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-2xl">
            <Button
              size="lg"
              variant="outline"
              className="rounded-2xl px-8 py-6 text-lg font-semibold border-2 hover:bg-primary hover:text-primary-foreground transform transition duration-200 hover:scale-[1.03]"
            >
              View All Books
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedBooks;