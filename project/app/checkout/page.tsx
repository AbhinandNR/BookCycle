"use client";

import { useState } from "react";
import Header from "@/components/navigation/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/hooks/CartContext";
import { useAuth } from "@/hooks/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function CheckoutPage() {
  const { cart, refreshCart, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    address: "",
    phone: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Define CartItem type for TypeScript
  type CartItem = {
    _id: string;
    name?: string;
    title?: string;
    price: number;
    quantity: number;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[0-9\s-]{10,}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDummyPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) return;
    
    if (!validateForm()) {
      setError('Please fix the errors in the form');
      return;
    }
    
    setError(null);
    setLoading(true);
    
    try {
      // simulate payment delay
      await new Promise((r) => setTimeout(r, 2000));
      const paymentId = `dummy_${Date.now()}`;
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartItems: cart.items,
          total: cart.totalAmount,
          paymentId,
          guestName: formData.fullName,
          guestEmail: formData.email,
          guestAddress: formData.address,
          guestPhone: formData.phone,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.error || "Failed to create order");
      }
      const data = await res.json();
      
      // Check if order was successful
      if (data.success) {
        // Clear cart immediately in UI
        clearCart();
        
        // Also refresh from server to ensure sync
        await refreshCart();
        
        // Store order for success page
        try { localStorage.setItem('lastOrder', JSON.stringify(data.order)); } catch {}
        
        // Redirect to success page
        router.push("/checkout/success");
      } else {
        throw new Error(data.message || 'Order creation failed');
      }
    } catch (e: any) {
      console.error("Dummy pay error:", e);
      setError(e.message || 'Payment failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-foreground mb-1">Checkout</h1>
            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}
          </div>
          {!cart || cart.items.length === 0 ? (
            <Card className="rounded-2xl shadow-lg">
              <CardContent className="p-6 text-center">
                <p>Your cart is empty.</p>
                <Button className="mt-4 rounded-xl" onClick={() => router.push("/buy")}>
                  Continue Shopping
                </Button>
              </CardContent>
            </Card>
          ) : (
            <form onSubmit={handleDummyPay} className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <Card className="rounded-2xl shadow-lg">
                  <CardHeader>
                    <CardTitle>Customer Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm text-muted-foreground">Full Name</label>
                          <Input 
                            name="fullName"
                            placeholder="Full Name" 
                            value={formData.fullName}
                            onChange={handleInputChange}
                            className={`rounded-xl ${errors.fullName ? 'border-red-500' : ''}`}
                          />
                          {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
                        </div>
                        
                        <div>
                          <label className="text-sm text-muted-foreground">Email</label>
                          <Input 
                            name="email"
                            type="email" 
                            placeholder="Email" 
                            value={formData.email}
                            onChange={handleInputChange}
                            className={`rounded-xl ${errors.email ? 'border-red-500' : ''}`}
                          />
                          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                        </div>
                        
                        <div>
                          <label className="text-sm text-muted-foreground">Phone</label>
                          <Input 
                            name="phone"
                            placeholder="Phone" 
                            value={formData.phone}
                            onChange={handleInputChange}
                            className={`rounded-xl ${errors.phone ? 'border-red-500' : ''}`}
                          />
                          {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                        </div>
                        
                        <div>
                          <label className="text-sm text-muted-foreground">Address</label>
                          <Textarea 
                            name="address"
                            placeholder="Shipping Address" 
                            value={formData.address}
                            onChange={handleInputChange}
                            className={`rounded-xl min-h-[100px] ${errors.address ? 'border-red-500' : ''}`}
                          />
                          {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="space-y-4">
                <Card className="rounded-2xl shadow-lg">
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {cart.items.map((item) => (
                        <div key={item._id} className="flex justify-between">
                          <div>
                            <p className="font-medium">{item.name || item.title || 'Unnamed Item'}</p>
                            <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                          </div>
                          <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>₹{cart.totalAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tax (18%)</span>
                        <span>₹{(cart.totalAmount * 0.18).toFixed(2)}</span>
                      </div>
                      <div className="border-t pt-2">
                        <div className="flex justify-between font-bold text-lg">
                          <span>Total</span>
                          <span>₹{(cart.totalAmount * 1.18).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <Button 
                      type="submit"
                      className="w-full py-6 text-lg rounded-xl"
                      disabled={loading || !cart?.items.length}
                    >
                      {loading ? 'Processing...' : `Pay ₹${(cart.totalAmount * 1.18).toFixed(2)}`}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
