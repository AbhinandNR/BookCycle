"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/navigation/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/AuthContext";

export default function CheckoutSuccessPage() {
  const [order, setOrder] = useState<any>(null);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    try {
      const raw = localStorage.getItem("lastOrder");
      if (raw) setOrder(JSON.parse(raw));
    } catch {}
  }, []);

  if (!order) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4">
            <Card className="rounded-2xl shadow-lg">
              <CardContent className="p-6 text-center">
                No recent order found.
                <Button className="mt-4 rounded-xl" onClick={() => router.push("/buy")}>Continue Shopping</Button>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card className="rounded-2xl shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700 text-2xl">
                <span>✅</span> Payment Successful
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-muted-foreground text-sm mb-2">Order ID: {order._id || order.orderId || "-"}</div>
              <Badge className="capitalize mb-2">{order.status || "Paid"}</Badge>
              <div className="space-y-2">
                {order.items?.map((it: any, idx: number) => (
                  <div key={it._id || idx} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{it.title}</div>
                      <div className="text-xs text-muted-foreground">{it.type === 'buy' ? 'Purchase' : 'Rental'}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs">Qty: {it.quantity}</div>
                      <div className="font-semibold">₹{it.subtotal}</div>
                    </div>
                  </div>
                ))}
              </div>
              <hr />
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">Total</div>
                <div className="text-lg font-bold">₹{order.totalAmount}</div>
              </div>
              {order.guestName && (
                <div className="text-sm text-muted-foreground">Name: {order.guestName}</div>
              )}
              {order.guestEmail && (
                <div className="text-sm text-muted-foreground">Email: {order.guestEmail}</div>
              )}
              {order.guestAddress && (
                <div className="text-sm text-muted-foreground">Address: {order.guestAddress}</div>
              )}
              {order.guestPhone && (
                <div className="text-sm text-muted-foreground">Phone: {order.guestPhone}</div>
              )}
              <div className="pt-2">
                {user ? (
                  <Button className="rounded-xl" onClick={() => router.push('/profile/orders')}>Go to Your Orders</Button>
                ) : (
                  <Button className="rounded-xl" onClick={() => router.push('/buy')}>Continue Shopping</Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
