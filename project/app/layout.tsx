import './globals.css';
import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { AuthProvider } from '@/hooks/AuthContext';
import { CartProvider } from '@/hooks/CartContext';
import SessionProviderWrapper from '@/components/providers/SessionProviderWrapper';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
});

const playfair = Playfair_Display({ 
  subsets: ['latin'],
  variable: '--font-playfair',
});

export const metadata: Metadata = {
  title: 'BookCycle - Give Books a New Life',
  description: 'Rent, buy, and sell used books. Join the cycle and give books a new life.',
  keywords: ['books', 'used books', 'rent books', 'sell books', 'buy books', 'textbooks'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
          rel="stylesheet"
          integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH"
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${inter.variable} ${playfair.variable} antialiased`}>
        <AuthProvider>
          <CartProvider>
            <SessionProviderWrapper>
              {children}
            </SessionProviderWrapper>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}