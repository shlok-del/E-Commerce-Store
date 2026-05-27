'use client';

import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ShoppingCart, Star, MessageSquare, ShieldCheck, Plus, Minus, Calendar, CheckCircle } from 'lucide-react';
import { api } from '../../../lib/api';
import { useAuthStore } from '../../../store/authStore';
import { useCartStore } from '../../../store/cartStore';
import { Button } from '../../../components/ui/Button';
import { Skeleton } from '../../../components/ui/Skeleton';
import { toast } from '../../../store/toastStore';
import { Badge } from '../../../components/ui/Badge';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const { user } = useAuthStore();
  const { addItem } = useCartStore();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // 1. Fetch Product Detail
  const { data: productRes, isLoading: isProductLoading, refetch: refetchProduct } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.products.getBySlug(slug),
  });

  // 2. Fetch User Orders (for review eligibility pre-validation)
  const { data: ordersRes, isLoading: isOrdersLoading } = useQuery({
    queryKey: ['my-orders-for-review'],
    queryFn: () => api.orders.list(),
    enabled: !!user,
  });

  const product = productRes?.data;
  const orders = ordersRes?.data || [];

  // Submit Review Mutation
  const reviewMutation = useMutation({
    mutationFn: (data: { rating: number; comment: string }) =>
      api.reviews.create(product.id, data),
    onSuccess: () => {
      toast.success('Review submitted successfully!');
      setCommentInput('');
      setRatingInput(5);
      refetchProduct();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to submit review.');
    },
  });

  if (isProductLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 w-full space-y-8 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square w-full rounded-3xl" />
          <div className="space-y-6">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center p-8">
        <h2 className="text-2xl font-bold">Product Not Found</h2>
        <p className="text-muted-foreground mt-2">The product you are looking for does not exist or has been removed.</p>
        <Link href="/products" className="mt-4 text-primary font-bold hover:underline">
          Return to Catalog
        </Link>
      </div>
    );
  }

  // Pre-validate review eligibility
  const userHasReviewed = user && product.reviews.some((r: any) => r.userId === user.id);
  
  const userHasDeliveredOrder = user && orders.some((order: any) =>
    order.status === 'DELIVERED' &&
    order.items.some((item: any) => item.productId === product.id)
  );

  const handleAddToCart = async () => {
    setIsAddingToCart(true);
    try {
      await addItem(product, qty, !!user);
      toast.success(`Added ${qty} x ${product.name} to cart.`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to add item to cart.');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentInput.trim().length < 5) {
      toast.error('Comment must be at least 5 characters long.');
      return;
    }
    reviewMutation.mutate({ rating: ratingInput, comment: commentInput });
  };

  const renderStars = (ratingVal: number, interactive = false, onSetRating?: (r: number) => void) => {
    const stars = [];
    const fullStars = Math.floor(ratingVal);
    const hasHalf = !interactive && ratingVal % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(
          <Star
            key={i}
            className={`h-5 w-5 fill-amber-400 text-amber-400 ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}`}
            onClick={() => interactive && onSetRating && onSetRating(i)}
          />
        );
      } else if (i === fullStars + 1 && hasHalf) {
        stars.push(<StarHalf key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />);
      } else {
        stars.push(
          <Star
            key={i}
            className={`h-5 w-5 text-gray-300 dark:text-gray-600 ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}`}
            onClick={() => interactive && onSetRating && onSetRating(i)}
          />
        );
      }
    }
    return stars;
  };

  const formattedDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full space-y-16 animate-in fade-in duration-300">
      {/* Product Details Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start relative z-10">
        {/* Left Side: Images */}
        <div className="space-y-6">
          {/* Main Large Image */}
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden glass p-2 shadow-2xl shadow-primary/10 transition-transform duration-500 hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/20 to-orange-500/20 mix-blend-overlay z-0 pointer-events-none" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.images[activeImageIndex] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600'}
              alt={product.name}
              className="relative z-10 h-full w-full object-cover object-center rounded-2xl"
            />
          </div>
          
          {/* Thumbnail list */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img: string, index: number) => (
                <button
                  key={index}
                  onClick={() => setActiveImageIndex(index)}
                  className={`relative w-20 aspect-square rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                    activeImageIndex === index ? 'border-primary scale-95 shadow-md' : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="h-full w-full object-cover object-center" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Details & Actions */}
        <div className="space-y-8 glass p-8 sm:p-10 rounded-3xl shadow-xl shadow-primary/5 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-fuchsia-500/20 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-violet-500/20 rounded-full blur-[80px] pointer-events-none" />

          <div className="space-y-3 relative z-10">
            <span className="text-xs font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-orange-500">
              {product.category}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">
              {product.name}
            </h1>
            
            {/* Rating Stars Summary */}
            <div className="flex items-center gap-2 pt-2">
              <div className="flex">{renderStars(product.averageRating || 0)}</div>
              <span className="text-sm font-semibold text-foreground">
                {(product.averageRating || 0).toFixed(1)}
              </span>
              <span className="text-sm text-muted-foreground font-medium">
                ({product.reviewCount} customer reviews)
              </span>
            </div>
          </div>

          <div className="border-y py-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Price</span>
              <p className="text-3xl font-black text-foreground mt-0.5">${product.price.toFixed(2)}</p>
            </div>
            
            <div>
              <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider block text-right">Availability</span>
              {product.stock > 0 ? (
                <Badge variant="success" className="mt-1">
                  In Stock ({product.stock} left)
                </Badge>
              ) : (
                <Badge variant="destructive" className="mt-1">
                  Out of Stock
                </Badge>
              )}
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          {product.stock > 0 && user?.role !== 'ADMIN' && (
            <div className="space-y-5 pt-6 border-t border-white/10 relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-sm font-bold text-foreground">Quantity</span>
                
                {/* Quantity Controls */}
                <div className="flex items-center border border-primary/20 rounded-2xl overflow-hidden glass shadow-sm">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="p-2.5 hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 font-bold text-sm w-12 text-center">{qty}</span>
                  <button
                    onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    className="p-2.5 hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Add to Cart button */}
              <Button
                variant="primary"
                size="lg"
                className="w-full h-14 text-base font-bold shadow-xl shadow-primary/20 rounded-2xl hover:-translate-y-1 transition-transform"
                onClick={handleAddToCart}
                isLoading={isAddingToCart}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 border-t pt-12">
        {/* Left Column: Review Form / Eligibility info */}
        <div className="space-y-6 lg:col-span-1">
          <h2 className="text-2xl font-extrabold tracking-tight">Customer Reviews</h2>
          
          {!user ? (
            <div className="p-5 border rounded-2xl glass bg-slate-50 dark:bg-slate-950/20 text-center">
              <p className="text-sm text-muted-foreground mb-4">Please log in to submit a review for this product.</p>
              <Link href="/login">
                <Button variant="outline" className="w-full">Log In</Button>
              </Link>
            </div>
          ) : userHasReviewed ? (
            <div className="p-5 border border-indigo-100 dark:border-indigo-950 rounded-2xl bg-indigo-50/30 dark:bg-indigo-950/10 flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">Review Submitted</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  You have already written a review for this product. We limit reviews to one per customer per item.
                </p>
              </div>
            </div>
          ) : !userHasDeliveredOrder ? (
            <div className="p-5 border border-amber-100 dark:border-amber-950/50 rounded-2xl bg-amber-50/20 dark:bg-amber-950/10 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-amber-800 dark:text-amber-300">Verified Purchase Required</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  To ensure quality feedback, only customers who purchased this product and had it delivered successfully are eligible to review it.
                </p>
              </div>
            </div>
          ) : (
            // User is eligible and has not reviewed yet: Show Form
            <form onSubmit={handleReviewSubmit} className="space-y-4 border p-6 rounded-2xl glass">
              <h3 className="font-bold text-base">Write a Review</h3>
              
              {/* Star Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase">Rating</label>
                <div className="flex gap-1">{renderStars(ratingInput, true, setRatingInput)}</div>
              </div>

              {/* Comment Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase">Comment</label>
                <textarea
                  placeholder="Share your experience with this product..."
                  rows={4}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  className="w-full p-3 rounded-xl border bg-transparent text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  required
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={reviewMutation.isPending}
              >
                Submit Review
              </Button>
            </form>
          )}
        </div>

        {/* Right Column: Review List */}
        <div className="lg:col-span-2 space-y-6">
          {product.reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-2xl text-center">
              <MessageSquare className="h-10 w-10 text-muted-foreground stroke-[1.5] mb-2" />
              <p className="text-sm font-bold text-foreground">No Reviews Yet</p>
              <p className="text-xs text-muted-foreground mt-1">Be the first to review this product!</p>
            </div>
          ) : (
            <div className="divide-y space-y-6">
              {product.reviews.map((review: any) => (
                <div key={review.id} className="pt-6 first:pt-0 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">{review.user.name}</p>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                        <Calendar className="h-3 w-3" />
                        {formattedDate(review.createdAt)}
                      </div>
                    </div>
                    
                    <div className="flex">{renderStars(review.rating)}</div>
                  </div>
                  <p className="text-sm text-foreground/90 leading-relaxed font-medium">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Inline fallback Link placeholder for TS compilation safety
import Link from 'next/link';
import { StarHalf } from 'lucide-react';
