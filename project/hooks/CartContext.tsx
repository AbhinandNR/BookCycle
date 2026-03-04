'use client';

import React, { useState, useEffect, createContext, useContext } from 'react';
import { useAuth } from './AuthContext';

interface CartItem {
  _id: string;
  bookId: string;
  title: string;
  type: 'buy' | 'rent';
  price: number;
  quantity: number;
  subtotal: number;
  image: string;
  rentPeriod?: number; // in days for rent items
}

interface Cart {
  _id: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
}

interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  addToCart: (bookId: string, type: 'buy' | 'rent', quantity?: number, rentPeriod?: number, totalPrice?: number) => Promise<void>;
  updateCartItem: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
  clearCart: () => void;
  getCartItemCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const refreshCart = async () => {
    if (!user) {
      setCart(null);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('/api/cart');
      if (response.ok) {
        const data = await response.json();
        setCart(data.cart);
      }
    } catch (error) {
      console.error('Cart fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (bookId: string, type: 'buy' | 'rent', quantity = 1, rentPeriod?: number, totalPrice?: number) => {
    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookId, type, quantity, rentPeriod, totalPrice }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add to cart');
      }

      const data = await response.json();
      let newCart: Cart = data.cart;
      // If server does not yet persist rentPeriod, ensure it exists in client state for the added item
      if (type === 'rent' && typeof rentPeriod === 'number') {
        const idx = newCart.items.findIndex((it) => it.bookId === bookId && it.type === 'rent');
        if (idx !== -1) {
          newCart = {
            ...newCart,
            items: newCart.items.map((it, i) => i === idx ? { ...it, rentPeriod } : it),
          };
        }
      }
      setCart(newCart);
    } catch (error) {
      console.error('Add to cart error:', error);
      throw error;
    }
  };

  const updateCartItem = async (itemId: string, quantity: number) => {
    try {
      const response = await fetch(`/api/cart/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update cart');
      }

      const data = await response.json();
      setCart(data.cart);
    } catch (error) {
      console.error('Update cart error:', error);
      throw error;
    }
  };

  const removeFromCart = async (itemId: string) => {
    try {
      const response = await fetch(`/api/cart/${itemId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to remove from cart');
      }

      const data = await response.json();
      setCart(data.cart);
    } catch (error) {
      console.error('Remove from cart error:', error);
      throw error;
    }
  };

  const clearCart = () => {
    setCart(null);
  };

  const getCartItemCount = () => {
    if (!cart) return 0;
    return cart.items.reduce((total, item) => total + item.quantity, 0);
  };

  useEffect(() => {
    if (user) {
      refreshCart();
    } else {
      setCart(null);
    }
  }, [user]);

  return (
    <CartContext.Provider value={{
      cart,
      loading,
      addToCart,
      updateCartItem,
      removeFromCart,
      refreshCart,
      clearCart,
      getCartItemCount,
    }}>
      {children}
    </CartContext.Provider>
  );
};