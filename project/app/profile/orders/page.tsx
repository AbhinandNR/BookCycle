"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/navigation/Header";
import Footer from "@/components/Footer";
import { useAuth } from "@/hooks/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface OrderItem {
  _id?: string;
  bookId: string;
  title: string;
  type: "buy" | "rent";
  price: number;
  quantity: number;
  subtotal: number;
}

interface Order {
  _id?: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  paymentId?: string;
  createdAt?: string;
  guestName?: string;
  guestEmail?: string;
  guestAddress?: string;
  guestPhone?: string;
}

export default function ProfileOrdersPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [guestOrder, setGuestOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isGuest = !user && searchParams.get("guest") === "1";

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true);
        if (user) {
          const res = await fetch("/api/orders", { cache: "no-store" });
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error || "Failed to fetch orders");
          setOrders(Array.isArray(data.orders) ? data.orders : []);
        } else if (isGuest) {
          try {
            const raw = localStorage.getItem("lastOrder");
            if (raw) {
              setGuestOrder(JSON.parse(raw));
            }
          } catch {}
        }
      } catch (e: any) {
        setError(e.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isGuest]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl font-semibold text-foreground mb-6">Your Orders</h1>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : user ? (
            orders.length === 0 ? (
              <Card className="rounded-2xl shadow-lg">
                <CardContent className="p-6 text-center">
                  You have no orders yet.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((o) => (
                  <Card key={o._id} className="rounded-2xl shadow-lg">
                    <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                      <div>
                        <CardTitle className="text-base">Order #{(o._id || "").toString().slice(-6).toUpperCase()}</CardTitle>
                        {o.createdAt && <div className="text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleString()}</div>}
                      </div>
                      <Badge className="capitalize">{o.status}</Badge>
                    </CardHeader>
                    <CardContent className="p-6 space-y-3">
                      {o.items.map((it, idx) => (
                        <div key={it._id || idx} className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{it.title}</div>
                            <div className="text-sm text-muted-foreground">{it.type === 'buy' ? 'Purchase' : 'Rental'}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm">Qty: {it.quantity}</div>
                            <div className="font-semibold">₹{it.subtotal}</div>
                          </div>
                        </div>
                      ))}
                      <hr />
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">Payment: {o.paymentId}</div>
                        <div className="text-lg font-bold">Total: ₹{o.totalAmount}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )
          ) : isGuest ? (
            guestOrder ? (
              <Card className="rounded-2xl shadow-lg">
                <CardHeader>
                  <CardTitle>Thank you for your order!</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    We have recorded your order. A confirmation has been sent to {guestOrder.guestEmail || "your email"}.
                  </div>
                  {guestOrder.items.map((it, idx) => (
                    <div key={it._id || idx} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{it.title}</div>
                        <div className="text-sm text-muted-foreground">{it.type === 'buy' ? 'Purchase' : 'Rental'}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm">Qty: {it.quantity}</div>
                        <div className="font-semibold">₹{it.subtotal}</div>
                      </div>
                    </div>
                  ))}
                  <hr />
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">Name: {guestOrder.guestName}</div>
                    <div className="text-lg font-bold">Total: ₹{guestOrder.totalAmount}</div>
                  </div>
                  <div className="text-sm text-muted-foreground">Email: {guestOrder.guestEmail}</div>
                  <div className="text-sm text-muted-foreground">Address: {guestOrder.guestAddress}</div>
                  <div className="text-sm text-muted-foreground">Phone: {guestOrder.guestPhone}</div>

                  <div className="pt-2">
                    <Button className="rounded-xl" onClick={() => router.push('/buy')}>Continue Shopping</Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="rounded-2xl shadow-lg">
                <CardContent className="p-6 text-center">
                  No recent guest order found.
                </CardContent>
              </Card>
            )
          ) : (
            <Card className="rounded-2xl shadow-lg">
              <CardContent className="p-6 text-center">
                Please log in to view your orders.
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
