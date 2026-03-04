"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/CartContext';
import { useAuth } from '@/hooks/AuthContext';
import { ShoppingCart, Star } from 'lucide-react';
import { toast } from 'sonner';

type Book = {
  _id: string;
  name: string;
  title?: string;
  author?: string;
  genre: string;
  condition: 'New' | 'Like New' | 'Good' | 'Fair';
  price?: number;
  priceRent?: number;
  photo: string;
  rating?: number;
  reviews?: number;
  isAvailable?: boolean;
};

interface Props {
  book: Book;
  showQuantityInput?: boolean;
}

export default function BookCard({ book, showQuantityInput = true }: Props) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [qty, setQty] = useState<number>(1);
  const [loading, setLoading] = useState(false);

  // Validate required fields and provide fallbacks
  const displayName = book.name || book.title || 'Untitled Book';
  const displayAuthor = book.author || 'Unknown';
  const displayPhoto = book.photo || '/placeholder-book.jpg';
  const displayBuyPrice = typeof book.price === 'number' ? book.price : undefined;
  const displayRentPrice = typeof book.priceRent === 'number' ? book.priceRent : undefined;
  const displayGenre = book.genre || 'General';
  const displayCondition = book.condition || 'Good';
  const displayRating = book.rating || 0;
  const displayReviews = book.reviews || 0;

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please log in to add items to cart');
      return;
    }

    if (!book._id || (displayBuyPrice === undefined && displayRentPrice === undefined)) {
      toast.error('Invalid book data');
      return;
    }

    setLoading(true);
    try {
      await addToCart(book._id, 'buy', Math.max(1, qty));
      toast.success(`Added "${displayName}" to cart!`);
    } catch (error: any) {
      console.error('Failed to add to cart:', error);
      toast.error(error.message || 'Failed to add to cart');
    } finally {
      setLoading(false);
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'New': return 'bg-green-100 text-green-800 border-green-200';
      case 'Like New': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Fair': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriceDisplay = () => {
    if (displayBuyPrice && displayRentPrice) {
      return (
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-green-600">
            Buy: ₹{displayBuyPrice.toLocaleString()}
          </span>
          <span className="text-2xl font-bold text-green-600">
            Rent: ₹{displayRentPrice.toLocaleString()}
          </span>
        </div>
      );
    } else if (displayBuyPrice) {
      return (
        <span className="text-2xl font-bold text-green-600">
          Buy: ₹{displayBuyPrice.toLocaleString()}
        </span>
      );
    } else if (displayRentPrice) {
      return (
        <span className="text-2xl font-bold text-green-600">
          Rent: ₹{displayRentPrice.toLocaleString()}
        </span>
      );
    } else {
      return (
        <span className="text-lg font-semibold text-gray-500">
          Price Not Available
        </span>
      );
    }
  }

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 h-full flex flex-col"
    >
      {/* Product Image */}
      <div className="relative w-full h-64 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
        <img
          src={displayPhoto}
          alt={displayName}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = '/placeholder-book.jpg';
          }}
        />
        
        {/* Condition Badge */}
        <div className="absolute top-3 left-3">
          <Badge className={`${getConditionColor(displayCondition)} border text-xs font-medium`}>
            {displayCondition}
          </Badge>
        </div>
        
        {/* Availability Badge */}
        {book.isAvailable === false && (
          <div className="absolute top-3 right-3">
            <Badge variant="destructive" className="text-xs">
              Sold Out
            </Badge>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="p-5 flex flex-col flex-1">
        {/* Rating */}
        {displayRating > 0 && (
          <div className="flex items-center gap-1 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < Math.floor(displayRating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            ))}
            <span className="text-sm text-gray-500 ml-1">({displayReviews})</span>
          </div>
        )}

        {/* Book Title */}
        <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {displayName}
        </h3>
        
        {/* Author */}
        <p className="text-sm text-gray-600 mb-2">
          by {displayAuthor}
        </p>
        
        {/* Genre */}
        <div className="mb-3">
          <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
            {displayGenre}
          </Badge>
        </div>
        
        {/* Price */}
          <div className="mb-4">
            {getPriceDisplay()}
          </div>
          
          {/* Quantity Input and Buy/Rent Buttons */}
          {showQuantityInput && (displayBuyPrice !== undefined || displayRentPrice !== undefined) && book.isAvailable !== false && (
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={1}
                max={10}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(10, parseInt(e.target.value || '1', 10))))}
                className="w-16 text-center rounded-lg border-gray-300 focus:border-blue-500"
                disabled={loading}
              />
              {displayBuyPrice !== undefined && (
                <Button
                  onClick={() => addToCart(book._id, 'buy', qty)}
                  disabled={loading || !user}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 font-semibold transition-colors duration-200 shadow-md hover:shadow-lg"
                >
                  <ShoppingCart className="w-4 h-4 mr-1" />
                  Buy Now
                </Button>
              )}
              {displayRentPrice !== undefined && (
                <Button
                  onClick={() => addToCart(book._id, 'rent', qty)}
                  disabled={loading || !user}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-lg py-2.5 font-semibold transition-colors duration-200 shadow-md hover:shadow-lg"
                >
                  <ShoppingCart className="w-4 h-4 mr-1" />
                  Rent
                </Button>
              )}
            </div>
          )}
        </div>
        {/* Sold out message */}
        {book.isAvailable === false && (
          <Button disabled className="w-full bg-gray-300 text-gray-500 rounded-lg py-2.5 font-semibold">
            Sold Out
          </Button>
        )}
      </motion.div>
  );
}
