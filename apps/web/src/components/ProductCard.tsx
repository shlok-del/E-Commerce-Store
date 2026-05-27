'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, StarHalf, ShoppingCart } from 'lucide-react';
import { Product } from '@store/types';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { Button } from './ui/Button';
import { toast } from '../store/toastStore';

interface ProductCardProps {
  product: Product & { averageRating?: number; reviewCount?: number };
}

export function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuthStore();
  const { addItem } = useCartStore();
  const [isAdding, setIsAdding] = useState(false);

  const rating = product.averageRating || 0;
  const reviewCount = product.reviewCount || 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to detail page if clicking add to cart
    setIsAdding(true);
    try {
      await addItem(product, 1, !!user);
      toast.success(`Added ${product.name} to cart.`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to add item to cart.');
    } finally {
      setIsAdding(false);
    }
  };

  const renderStars = (ratingVal: number) => {
    const stars = [];
    const fullStars = Math.floor(ratingVal);
    const hasHalf = ratingVal % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />);
      } else if (i === fullStars + 1 && hasHalf) {
        stars.push(<StarHalf key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />);
      } else {
        stars.push(<Star key={i} className="h-4 w-4 text-gray-300 dark:text-gray-600" />);
      }
    }
    return stars;
  };

  return (
    <Link href={`/products/${product.slug}`} className="group flex flex-col justify-between h-full bg-card hover:shadow-xl border rounded-2xl overflow-hidden hover-scale duration-300">
      {/* Product Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600'}
          alt={product.name}
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-bold tracking-wider uppercase text-xs px-3 py-1.5 border border-white/30 rounded-full">
              Out of stock
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-1 p-5 gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
          {product.category}
        </span>
        
        <h3 className="font-bold text-foreground text-base tracking-tight truncate group-hover:text-primary transition-colors">
          {product.name}
        </h3>

        {/* Ratings */}
        <div className="flex items-center gap-1">
          <div className="flex">{renderStars(rating)}</div>
          <span className="text-xs text-muted-foreground font-medium">({reviewCount})</span>
        </div>

        {/* Bottom Panel */}
        <div className="flex items-center justify-between mt-auto pt-4 border-t">
          <span className="text-lg font-black text-foreground">
            ${product.price.toFixed(2)}
          </span>

          <Button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            variant={product.stock <= 0 ? 'outline' : 'primary'}
            size="sm"
            isLoading={isAdding}
            className="rounded-full h-9 px-3"
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Link>
  );
}
