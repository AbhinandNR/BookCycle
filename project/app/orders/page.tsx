"use client";

import { useEffect, useState } from "react";
import Header from "@/components/navigation/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface OrderItem {
  _id: string;
  bookId: string;
  title: string;
  type: "buy" | "rent";
  price: number;
  quantity: number;
  subtotal: number;
}

interface Order {
  _id: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  paymentId: string;
  createdAt: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/orders", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to fetch orders");
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      } catch (e: any) {
        setError(e.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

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
          ) : orders.length === 0 ? (
            <Card className="rounded-2xl shadow-lg">
              <CardContent className="p-6 text-center">No orders yet.</CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <Card key={o._id} className="rounded-2xl shadow-lg">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-base">Order #{o._id.slice(-6).toUpperCase()}</CardTitle>
                    <Badge className="capitalize">{o.status}</Badge>
                  </CardHeader>
                  <CardContent className="p-6 space-y-3">
                    {o.items.map((it) => (
                      <div key={it._id} className="flex items-center justify-between">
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
                    {/** Shipping Address **/}
                    { (o as any).shippingAddress && (
                      <div className="mt-2 text-sm text-muted-foreground">
                        <div>Ship to: {(o as any).shippingAddress.street}, {(o as any).shippingAddress.city}, {(o as any).shippingAddress.state} {(o as any).shippingAddress.zipCode}</div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
