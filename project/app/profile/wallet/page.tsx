"use client";
import { useEffect, useState } from "react";
import Header from "@/components/navigation/Header";
import Footer from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/AuthContext";

export default function WalletPage() {
  const { user } = useAuth();
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setUnauthorized(false);
        const res = await fetch("/api/wallet", { cache: "no-store" });
        if (res.status === 401) {
          setUnauthorized(true);
          setBalance(0);
          setTransactions([]);
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to fetch wallet");
        setBalance(data.balance || 0);
        setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      } catch (e: any) {
        setError(e.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (unauthorized) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center">
          <p className="text-lg text-muted-foreground mb-4">Please <a href="/auth/login" className="text-primary underline">log in</a> to view your wallet.</p>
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
          <h1 className="text-2xl font-semibold text-foreground mb-6">Wallet</h1>
          <Card className="rounded-2xl shadow-lg mb-6">
            <CardContent className="p-6 text-center">
              <div className="text-lg text-muted-foreground mb-1">Current Balance</div>
              <div className="text-4xl font-bold text-green-700">₹{balance}</div>
            </CardContent>
          </Card>

          <h2 className="text-lg font-semibold mb-2">Transaction History</h2>
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : transactions.length === 0 ? (
            <Card className="rounded-2xl shadow-lg">
              <CardContent className="p-6 text-center">No transactions yet.</CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx, idx) => (
                <Card key={idx} className="rounded-2xl shadow-md">
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium">
                        {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                        {tx.type === "refund" && <Badge className="ml-2 bg-green-100 text-green-700">Refund</Badge>}
                        {tx.type === "deposit" && <Badge className="ml-2 bg-blue-100 text-blue-700">Deposit</Badge>}
                        {tx.type === "payment" && <Badge className="ml-2 bg-red-100 text-red-700">Payment</Badge>}
                      </div>
                      <div className="text-xs text-muted-foreground">{tx.description}</div>
                    </div>
                    <div className={`text-lg font-bold ${tx.type === "refund" || tx.type === "deposit" ? "text-green-700" : "text-red-700"}`}>
                      {tx.type === "refund" || tx.type === "deposit" ? "+" : "-"}₹{tx.amount}
                    </div>
                    <div className="text-xs text-muted-foreground text-right min-w-[100px]">{new Date(tx.date).toLocaleString()}</div>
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

