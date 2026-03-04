"use client";
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/AuthContext";
import Header from "@/components/navigation/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { UserCircle, ArrowRight, Wallet, Settings } from "lucide-react";

export default function ProfileHome() {
  const { user } = useAuth();
  const router = useRouter();
  const [wallet, setWallet] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.replace("/auth/login");
      return;
    }
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/wallet", { cache: "no-store" });
        const data = await res.json();
        setWallet(data.balance ?? null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-muted/50">
      <Header />
      <main className="pt-28 pb-16 container mx-auto px-4">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-4xl font-bold mb-8 text-center"
        >
          Welcome Back, {user.name} <span className="inline-block">👋</span>
        </motion.h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="rounded-2xl shadow-xl bg-white/90">
              <CardHeader className="flex flex-row items-center gap-3 pb-4">
                <UserCircle className="w-12 h-12 text-primary" />
                <div>
                  <CardTitle className="text-xl">{user.name}</CardTitle>
                  <div className="text-sm text-muted-foreground">{user.email}</div>
                </div>
              </CardHeader>
              <CardContent className="pt-0 pb-4">
                <div className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-green-600" />
                  <span className="text-lg font-semibold">Wallet:</span>
                  <span className="text-lg">{wallet === null ? 'Loading...' : `₹${wallet}`}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col gap-6 justify-center"
          >
            <Button
              size="lg"
              variant="outline"
              className="rounded-2xl shadow-md flex items-center justify-between px-6 py-5 text-lg hover:bg-primary/10 transition group"
              onClick={() => router.push("/profile/orders")}
            >
              <span className="flex items-center gap-2"><ArrowRight className="w-5 h-5 text-primary group-hover:translate-x-1 transition" />Your Orders</span>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-2xl shadow-md flex items-center justify-between px-6 py-5 text-lg hover:bg-primary/10 transition group"
              onClick={() => router.push("/profile/wallet")}
            >
              <span className="flex items-center gap-2"><Wallet className="w-5 h-5 text-green-600 group-hover:scale-110 transition" />Your Wallet</span>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-2xl shadow-md flex items-center justify-between px-6 py-5 text-lg hover:bg-primary/10 transition group"
              onClick={() => router.push("/profile/settings")}
            >
              <span className="flex items-center gap-2"><Settings className="w-5 h-5 text-muted-foreground group-hover:rotate-12 transition" />Settings</span>
            </Button>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
