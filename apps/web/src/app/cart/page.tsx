'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Tag } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { toast } from '../../store/toastStore';

export default function CartPage() {
  const { user } = useAuthStore();
  const { items, updateQuantity, removeItem } = useCartStore();
  
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 15;
  const discount = subtotal * (discountPercent / 100);
  const total = subtotal - discount + shipping;

  const handleUpdateQty = async (itemId: string, newQty: number, stock: number) => {
    if (newQty <= 0) return;
    if (newQty > stock) {
      toast.error(`Only ${stock} items available in stock.`);
      return;
    }
    try {
      await updateQuantity(itemId, newQty, !!user);
    } catch (err: any) {
      toast.error(err.message || 'Failed to update quantity.');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      await removeItem(itemId, !!user);
      toast.success('Item removed from cart.');
    } catch (err: any) {
      toast.error(err.message || 'Failed to remove item.');
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'SAVE10') {
      setDiscountPercent(10);
      toast.success('Promo code SAVE10 applied! 10% discount added.');
    } else if (promoCode.trim() === '') {
      toast.error('Please enter a promo code.');
    } else {
      toast.error('Invalid promo code. Try "SAVE10" for 10% off.');
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 w-full">
        <EmptyState
          type="cart"
          title="Your Cart is Empty"
          description="Looks like you haven't added anything to your cart yet. Take a look at our fresh catalog!"
          actionText="Start Shopping"
          onAction={() => window.location.href = '/products'}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full animate-in fade-in duration-300">
      <h1 className="text-3xl font-extrabold tracking-tight pb-6 border-b flex items-center gap-2">
        <ShoppingCart className="h-8 w-8 text-primary" /> Shopping Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8 items-start">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 p-4 border rounded-2xl bg-card glass hover:shadow-md transition-shadow">
              {/* Product Image */}
              <div className="relative w-24 aspect-square rounded-xl overflow-hidden bg-gray-50 flex-shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.product.images[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=150'}
                  alt={item.product.name}
                  className="h-full w-full object-cover object-center"
                />
              </div>

              {/* Product Info */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-base leading-tight truncate max-w-[280px]">
                      <Link href={`/products/${item.product.slug}`} className="hover:text-primary transition-colors">
                        {item.product.name}
                      </Link>
                    </h3>
                    
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-muted-foreground hover:text-rose-600 transition-colors p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-xs text-primary font-bold uppercase tracking-wider mt-1 block">
                    {item.product.category}
                  </span>
                </div>

                <div className="flex justify-between items-end mt-4">
                  {/* Quantity controls */}
                  <div className="flex items-center border rounded-lg overflow-hidden bg-background">
                    <button
                      onClick={() => handleUpdateQty(item.id, item.quantity - 1, item.product.stock)}
                      className="p-1.5 hover:bg-accent text-muted-foreground hover:text-foreground"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-3 font-bold text-xs w-8 text-center">{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQty(item.id, item.quantity + 1, item.product.stock)}
                      className="p-1.5 hover:bg-accent text-muted-foreground hover:text-foreground"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Price */}
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">
                      ${item.product.price.toFixed(2)} each
                    </p>
                    <p className="text-base font-black text-foreground mt-0.5">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Order Summary Panel */}
        <div className="space-y-6">
          <div className="border rounded-2xl bg-card glass p-6 space-y-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight border-b pb-4">Order Summary</h2>

            {/* Calculations details */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm text-muted-foreground font-semibold">
                <span>Subtotal</span>
                <span className="text-foreground">${subtotal.toFixed(2)}</span>
              </div>
              
              {discountPercent > 0 && (
                <div className="flex justify-between text-sm text-emerald-600 font-semibold">
                  <span>Discount ({discountPercent}%)</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-sm text-muted-foreground font-semibold">
                <span>Shipping</span>
                <span className="text-foreground">
                  {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              
              {shipping > 0 && (
                <p className="text-[10px] text-muted-foreground italic leading-relaxed">
                  Add ${(150 - subtotal).toFixed(2)} more to unlock free shipping!
                </p>
              )}

              <div className="flex justify-between text-base font-bold border-t pt-4 mt-2">
                <span>Total</span>
                <span className="text-primary text-xl font-black">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Promo code form */}
            <form onSubmit={handleApplyPromo} className="pt-2 border-t flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Promo Code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="w-full h-10 pl-8 pr-3 rounded-xl border bg-transparent text-sm uppercase focus-visible:outline-none"
                />
                <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
              <Button type="submit" variant="outline" className="h-10 text-xs rounded-xl">
                Apply
              </Button>
            </form>

            {/* Checkout proceed link */}
            <Link href="/checkout" className="block w-full">
              <Button variant="primary" className="w-full">
                Proceed to Checkout
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
