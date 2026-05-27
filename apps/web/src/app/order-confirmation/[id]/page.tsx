'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, ShoppingBag, ArrowRight, Truck, Calendar } from 'lucide-react';
import { api } from '../../../lib/api';
import { Skeleton } from '../../../components/ui/Skeleton';
import { Button } from '../../../components/ui/Button';

export default function OrderConfirmationPage({ params }: { params: { id: string } }) {
  const { id } = params;

  const { data: orderRes, isLoading } = useQuery({
    queryKey: ['order-confirmation', id],
    queryFn: () => api.orders.getDetail(id),
  });

  const order = orderRes?.data;

  // Calculate estimated delivery date (4 days from order creation)
  const getDeliveryDate = (createdAtStr: string) => {
    const d = new Date(createdAtStr);
    d.setDate(d.getDate() + 4);
    return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <Skeleton className="h-16 w-16 mx-auto rounded-full" />
        <Skeleton className="h-8 w-3/4 mx-auto" />
        <Skeleton className="h-6 w-1/2 mx-auto" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center p-8">
        <h2 className="text-2xl font-bold">Order Not Found</h2>
        <p className="text-muted-foreground mt-2">The order confirmation you are looking for does not exist.</p>
        <Link href="/" className="mt-4">
          <Button>Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8 w-full animate-in zoom-in-95 duration-300">
      <div className="text-center space-y-6 flex flex-col items-center">
        {/* Success Icon */}
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 animate-bounce">
          <CheckCircle2 className="h-12 w-12 stroke-[1.5]" />
        </div>

        <div className="space-y-2">
          <p className="text-xs uppercase font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">
            Payment Confirmed
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">
            Thank you for your order!
          </h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            Your transaction has been processed. We sent a receipt and order details to your registered email address.
          </p>
        </div>

        {/* Info card */}
        <div className="w-full border rounded-2xl bg-card glass p-6 divide-y space-y-4">
          <div className="flex justify-between items-center text-sm font-semibold pb-4">
            <span className="text-muted-foreground">Order ID</span>
            <span className="text-foreground select-all bg-muted px-2 py-0.5 rounded text-xs tracking-mono font-bold">
              {order.id}
            </span>
          </div>

          <div className="flex items-start gap-3 pt-4 pb-4">
            <Truck className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
            <div className="text-left">
              <span className="text-xs font-bold text-muted-foreground uppercase">Estimated Delivery</span>
              <p className="text-sm font-bold text-foreground mt-0.5 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                {getDeliveryDate(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex justify-between items-center text-sm font-bold pt-4">
            <span className="text-muted-foreground">Total Paid</span>
            <span className="text-primary text-lg font-black">${order.total.toFixed(2)}</span>
          </div>
        </div>

        {/* Action button redirection links */}
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center pt-4">
          <Link href={`/orders/${order.id}`} className="w-full sm:w-auto">
            <Button variant="primary" className="w-full">
              Track Order Status
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/products" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full">
              <ShoppingBag className="mr-2 h-4 w-4" />
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
