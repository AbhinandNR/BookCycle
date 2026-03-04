'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/AuthContext';
import { useCart } from '@/hooks/CartContext';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  ShoppingCart, 
  Menu, 
  X,
  BookOpen,
  Recycle,
  XCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

const Header = () => {
  const { user, logout } = useAuth();
  const { getCartItemCount } = useCart();
  const cartItemCount = getCartItemCount();
  const router = useRouter();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'Buy', href: '/buy' },
    { name: 'Rent', href: '/rent' },
    { name: 'Genres', href: '/genres' },
    { name: 'Notes', href: '/notes' },
    { name: 'Sell/Rent', href: '/sell-rent' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/search?query=${encodeURIComponent(q)}`);
    setIsMobileMenuOpen(false);
  };
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };
  
  const handleClearSearch = () => {
    setSearchQuery('');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-background/80 backdrop-blur-md shadow-lg border-b border-border/50'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 w-full">
        <div className="flex justify-between items-center w-full">
          {/* Left: Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center space-x-2 group">
              <motion.div 
                whileHover={{ rotate: 180 }} 
                transition={{ duration: 0.3 }} 
                className="relative"
              >
                <Recycle className="w-8 h-8 text-primary" />
                <BookOpen className="w-4 h-4 absolute -top-1 -right-1 text-primary" />
              </motion.div>
              <span className="font-playfair text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                BookCycle
              </span>
            </Link>
          </div>

          {/* Center: Nav Links (Desktop) */}
          <nav className="hidden lg:flex items-center justify-center flex-1">
            <div className="flex gap-8">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 rounded-md hover:bg-gray-100 transition-colors whitespace-nowrap"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </nav>

          {/* Right: Search and Actions */}
          <div className="flex items-center gap-4">
            {/* Search (Desktop) */}
            {/* <form
              className="hidden lg:flex items-center gap-2"
              onSubmit={handleSearch}
              role="search"
              aria-label="Site search"
            >
              <div className="relative w-64">
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Search books..."
                  className="w-full rounded-md border px-4 py-2 text-gray-700 pr-10"
                  aria-label="Search books"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-10 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                )}
                <Button 
                  type="submit" 
                  variant="secondary" 
                  size="icon" 
                  className="absolute right-0 top-0 h-full rounded-l-none"
                  aria-label="Search"
                >
                  <Search className="w-5 h-5" />
                </Button>
              </div>
            </form> */}
            
            <Link href="/cart" className="relative">
              <Button variant="ghost" size="icon">
                <ShoppingCart className="w-5 h-5" />
                {cartItemCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 min-w-[20px] rounded-full bg-primary p-1 text-xs text-white">
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
            </Link>
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">Hi, {user.name || 'User'}</span>
                
                {/* Admin Button - Only show if user has admin role */}
                {/* {(user.role === 'admin' || user.role === 'superadmin') && (
                  <Link href="/admin">
                    <Button 
                      variant="default"
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                    >
                      Admin
                    </Button>
                  </Link>
                )} */}
                
                <Button 
                  onClick={logout} 
                  variant="outline" 
                  size="sm"
                  className="rounded-full px-4"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <Link href="/auth/login">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl px-6">
                  Login
                </Button>
              </Link>
            )}

            <Link 
              href="/profile" 
              className="ml-2 font-medium text-lg text-muted-foreground hover:text-primary transition"
            >
              Profile
            </Link>

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden ml-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden mt-4 overflow-hidden"
          >
            <div className="flex flex-col gap-4 py-4">
              {/* Mobile search */}
              <form
                className="flex gap-2"
                onSubmit={handleSearch}
              >
                <div className="relative w-full">
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search books..."
                    className="w-full pr-10"
                    aria-label="Search books"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="absolute right-10 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label="Clear search"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  )}
                  <Button 
                    type="submit" 
                    size="icon" 
                    className="absolute right-0 top-0 h-full rounded-l-none"
                    aria-label="Search"
                  >
                    <Search className="w-5 h-5" />
                  </Button>
                </div>
              </form>

              {/* Mobile nav links */}
              <nav className="flex flex-col gap-2">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 rounded-md"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
                
                {!user && (
                  <Link
                    href="/auth/login"
                    className="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 rounded-md"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                )}
                
                <Link
                  href="/profile"
                  className="block px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Profile
                </Link>
                
                <Link
                  href="/cart"
                  className="flex items-center px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Cart
                  {cartItemCount > 0 && (
                    <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-primary text-white">
                      {cartItemCount}
                    </span>
                  )}
                </Link>
                
                {user && (
                  <button
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 rounded-md"
                  >
                    Logout
                  </button>
                )}
              </nav>
            </div>
          </motion.div>
        )}
      </div>
    </header>
  );
};

export default Header;
