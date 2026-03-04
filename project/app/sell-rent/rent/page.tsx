"use client";
import React, { useEffect, useState } from 'react';
import Header from '@/components/navigation/Header';

interface RentBook {
  _id: string;
  name: string;
  title?: string;
  condition: 'New' | 'Like New' | 'Good' | 'Fair';
  photo: string;
}

export default function RentPage() {
  const [books, setBooks] = useState<RentBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchRentBooks() {
      try {
        setLoading(true);
        const res = await fetch('/api/books/rent', { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Failed to fetch rent books');
        }
        if (isMounted) setBooks(Array.isArray(data.books) ? data.books : []);
      } catch (err: any) {
        if (isMounted) setError(err.message || 'Something went wrong');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchRentBooks();
    return () => { isMounted = false; };
  }, []);

  if (loading) return (
    <>
      <Header />
      <div className="container py-4">Loading...</div>
    </>
  );
  if (error) return (
    <>
      <Header />
      <div className="container py-4 text-danger">{error}</div>
    </>
  );

  if (!books.length) {
    return (
      <>
        <Header />
        <div className="container py-4">
          <h5>No books available for rent right now.</h5>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="container py-4">
        <div className="row g-3">
          {books.map((b) => (
            <div className="col-12 col-sm-6 col-md-4 col-lg-3" key={b._id}>
              <div className="card h-100">
                <img
                  src={b.photo}
                  alt={b.name}
                  className="card-img-top"
                  style={{ height: 200, objectFit: 'contain' }}
                />
                <div className="card-body">
                  <h6 className="card-title mb-1">{b.name}</h6>
                  {b.title && <p className="text-muted mb-1">{b.title}</p>}
                  <span className="badge bg-secondary">{b.condition}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
