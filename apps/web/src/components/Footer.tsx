'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { toast } from '../store/toastStore';
import { Button } from './ui/Button';

export function Footer() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      toast.success('Thank you for subscribing to our newsletter!');
      setEmail('');
    } else {
      toast.error('Please enter a valid email address.');
    }
  };

  return (
    <footer className="border-t bg-gray-50 dark:bg-slate-950 mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold tracking-tight text-primary">
              ThireNex<span className="text-foreground">.</span>
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Elevating your lifestyle with our curated collection of premium electronics, clothing, books, and home essentials.
            </p>
          </div>

          {/* Categories Links */}
          <div>
            <h4 className="text-sm font-semibold tracking-wider text-foreground uppercase mb-4">Shop Categories</h4>
            <ul className="space-y-2">
              {['Electronics', 'Clothing', 'Books', 'Home'].map((cat) => (
                <li key={cat}>
                  <Link 
                    href={`/products?category=${cat.toLowerCase()}`}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold tracking-wider text-foreground uppercase mb-4">Customer Service</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/products" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Product Catalog
                </Link>
              </li>
              <li>
                <Link href="/cart" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/orders" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Order Tracking
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter signup */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold tracking-wider text-foreground uppercase">Stay Updated</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="px-4 py-2 text-sm rounded-xl border bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <Button type="submit" variant="primary" className="h-10 text-xs">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className="border-t mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} ThireNex Inc. All rights reserved. Made with love for premium software engineering.
          </p>
          <div className="flex gap-4">
            <span className="text-xs text-muted-foreground cursor-pointer hover:text-primary transition-colors">Privacy Policy</span>
            <span className="text-xs text-muted-foreground cursor-pointer hover:text-primary transition-colors">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
