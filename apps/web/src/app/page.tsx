'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Sparkles, Laptop, Shirt, BookOpen, Home as HomeIcon } from 'lucide-react';
import { api } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { Skeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';

export default function HomePage() {
  // Query featured products (limit to 4 recent products)
  const { data: productsRes, isLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => api.products.list({ limit: 4 }),
  });

  const featuredProducts = productsRes?.data || [];

  const categories = [
    { name: 'Electronics', slug: 'electronics', icon: <Laptop className="h-6 w-6" />, count: '15+ Items', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500' },
    { name: 'Clothing', slug: 'clothing', icon: <Shirt className="h-6 w-6" />, count: '30+ Items', image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500' },
    { name: 'Books', slug: 'books', icon: <BookOpen className="h-6 w-6" />, count: '10+ Items', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500' },
    { name: 'Home', slug: 'home', icon: <HomeIcon className="h-6 w-6" />, count: '20+ Items', image: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=500' },
  ];

  return (
    <div className="flex flex-col gap-16 pb-12 animate-in fade-in duration-500">
      <section className="relative overflow-hidden bg-background text-foreground py-24 sm:py-32 min-h-[90vh] flex items-center border-b border-white/10">
        {/* Animated Background Gradients */}
        <div className="absolute top-10 left-10 w-[30rem] h-[30rem] bg-violet-600/30 rounded-full mix-blend-screen filter blur-[100px] animate-float" />
        <div className="absolute top-20 right-10 w-[25rem] h-[25rem] bg-fuchsia-600/30 rounded-full mix-blend-screen filter blur-[100px] animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute -bottom-10 left-1/2 w-[35rem] h-[35rem] bg-orange-500/20 rounded-full mix-blend-screen filter blur-[100px] animate-float" style={{ animationDelay: '4s' }} />

        {/* Mesh Gradient Base */}
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-orange-500/5 animate-gradient-x" />
        
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="max-w-4xl mx-auto text-center space-y-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-white/20 shadow-lg text-xs font-bold text-primary uppercase tracking-widest animate-pulse-glow">
              <Sparkles className="h-4 w-4" />
              The Next Gen E-Store Experience
            </div>
            
            <h1 className="text-5xl sm:text-7xl font-black tracking-tighter leading-[1.1]">
              Elevate Your Lifestyle <br />
              <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-500 bg-clip-text text-transparent">
                Curated For You.
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground leading-relaxed font-medium max-w-2xl mx-auto">
              Explore high-performance electronics, premium apparel, inspiring reads, and modern home decor. Free worldwide shipping on orders over $150.
            </p>
            
            <div className="flex flex-wrap justify-center gap-6 pt-4">
              <Link href="/products">
                <Button variant="primary" size="lg" className="rounded-full shadow-xl shadow-primary/20 hover:shadow-primary/40 h-14 px-8 text-base font-bold transition-all hover:-translate-y-1">
                  Explore Catalog
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/products?category=electronics">
                <Button variant="outline" size="lg" className="rounded-full h-14 px-8 text-base font-bold glass hover:bg-foreground/5 transition-all hover:-translate-y-1">
                  Shop Tech
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills & Cards */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full space-y-8">
        <div className="text-center md:text-left">
          <h2 className="text-3xl font-extrabold tracking-tight">Shop by Category</h2>
          <p className="text-muted-foreground text-sm mt-1">Browse our carefully curated collections.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link 
              key={cat.slug} 
              href={`/products?category=${cat.slug}`}
              className="group relative flex flex-col justify-end aspect-[4/3] rounded-2xl overflow-hidden hover-scale duration-300 border"
            >
              {/* background image */}
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                style={{ backgroundImage: `url(${cat.image})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              
              <div className="relative z-10 p-5 text-white flex justify-between items-end">
                <div>
                  <div className="flex items-center gap-2 text-indigo-300 mb-1">
                    {cat.icon}
                  </div>
                  <h3 className="text-lg font-bold tracking-tight">{cat.name}</h3>
                  <span className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">
                    {cat.count}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md border border-white/10 flex items-center justify-center group-hover:bg-primary transition-colors">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Featured Products</h2>
            <p className="text-muted-foreground text-sm mt-1">Our latest releases and bestselling items.</p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-4 border rounded-2xl p-5">
                <Skeleton className="aspect-square w-full" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-5 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Trust Badges */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-6 border-y">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center sm:text-left">
          <div className="space-y-2">
            <h4 className="text-base font-bold">Fast & Free Shipping</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Enjoy free standard delivery on all qualifying orders over $150. Packaged with care and shipped immediately.
            </p>
          </div>
          <div className="space-y-2 border-t sm:border-t-0 sm:border-x sm:px-8 pt-6 sm:pt-0">
            <h4 className="text-base font-bold">Secure Checkout</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Rest easy knowing your financial details are processed securely through Stripe, featuring advanced standard encryption.
            </p>
          </div>
          <div className="space-y-2 border-t sm:border-t-0 pt-6 sm:pt-0">
            <h4 className="text-base font-bold">Satisfaction Guaranteed</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Not completely in love with your item? Return it within 30 days for a zero-hassle exchange or full refund.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
