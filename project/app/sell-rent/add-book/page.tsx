"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/AuthContext";
import Header from "@/components/navigation/Header";

export default function AddBookPage() {
  const { user } = useAuth();
  const [category, setCategory] = useState<'sell'|'rent'>('sell');
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [condition, setCondition] = useState("");
  const [price, setPrice] = useState("");
  const [photo, setPhoto] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const ownerId = (user as any)?._id || (user as any)?.id || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload: any = {
        name,
        category,
        genre,
        condition,
        photo,
        description,
        ownerId,
      };
      // Add category-specific fields
      if (category === 'rent') {
        payload.title = title;
      } else {
        payload.price = Number(price);
        if (title) payload.title = title;
      }
      console.log('Sending payload:', payload);
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to add book");
        toast.error("❌ Error – Something went wrong while adding the book.");
        return;
      }
      toast.success("✅ Success! – Book has been added to the database.");
      // Clear form fields and keep user on the same page
      setName("");
      setTitle("");
      setGenre("");
      setCondition("");
      setPrice("");
      setPhoto("");
      setDescription("");
    } catch (err: any) {
      console.error('Form submission error:', err);
      setError(err.message || "Failed to add book");
      toast.error("❌ Error – Something went wrong while adding the book.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <Header />
      </header>
      
      {/* Main Content */}
      <main className="container mx-auto px-4 pt-24 pb-10">
        <h1 className="text-3xl font-bold text-center mb-6">Sell or Rent</h1>
        <div className="flex items-center justify-center">
          <Card className="max-w-xl w-full shadow-xl rounded-2xl">
            <CardHeader>
              <CardTitle>Sale or Send</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant={category === 'sell' ? 'default' : 'outline'}
                    onClick={() => setCategory('sell')}
                    className="flex-1"
                  >
                    Sell
                  </Button>
                  <Button
                    type="button"
                    variant={category === 'rent' ? 'default' : 'outline'}
                    onClick={() => setCategory('rent')}
                    className="flex-1"
                  >
                    Rent
                  </Button>
                </div>
                <Input required value={name} onChange={e => setName(e.target.value)} placeholder="Book Name *" />
                {category === 'rent' && (
                  <Input required value={title} onChange={e => setTitle(e.target.value)} placeholder="Book Title *" />
                )}
                <Input required value={genre} onChange={e => setGenre(e.target.value)} placeholder="Genre *" />
                <select
                  required
                  value={condition}
                  onChange={e => setCondition(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-base"
                >
                  <option value="">Book Condition *</option>
                  <option value="New">New</option>
                  <option value="Like New">Like New</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                </select>
                {category === 'sell' && (
                  <Input
                    required
                    type="number"
                    min={0}
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    placeholder="Price (₹) *"
                  />
                )}
                <Input required value={photo} onChange={e => setPhoto(e.target.value)} placeholder="Book Photo URL *" />
                <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" />
                <Button type="submit" className="w-full rounded-xl mt-2" disabled={loading}>
                  {loading ? 'Adding...' : 'Add Book'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
