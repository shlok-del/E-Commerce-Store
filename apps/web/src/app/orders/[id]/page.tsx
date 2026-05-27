'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ArrowRight, Truck, MapPin, DollarSign, Calendar, AlertTriangle, CheckCircle, PackageOpen } from 'lucide-react';
import { api } from '../../../lib/api';
import { Skeleton } from '../../../components/ui/Skeleton';
import { Button } from '../../../components/ui/Button';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { cn } from '../../../lib/utils';
import { OrderStatus } from '@store/types';

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;

  const { data: response, isLoading } = useQuery({
    queryKey: ['order-detail', id],
    queryFn: () => api.orders.getDetail(id),
  });

  const order = response?.data;

  const steps: { key: OrderStatus; label: string; desc: string }[] = [
    { key: 'PENDING', label: 'Ordered', desc: 'Order details recorded' },
    { key: 'PROCESSING', label: 'Processing', desc: 'Preparing for shipment' },
    { key: 'SHIPPED', label: 'Shipped', desc: 'Package with courier' },
    { key: 'DELIVERED', label: 'Delivered', desc: 'Delivered successfully' },
  ];

  const getStepIndex = (status: OrderStatus) => {
    const progression = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
    return progression.indexOf(status);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 w-full space-y-6 animate-pulse">
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center p-8">
        <h2 className="text-2xl font-bold">Order Not Found</h2>
        <p className="text-muted-foreground mt-2">The order tracking details could not be retrieved.</p>
        <Link href="/orders">
          <Button variant="outline" className="mt-4">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Orders
          </Button>
        </Link>
      </div>
    );
  }

  const currentStepIdx = getStepIndex(order.status as OrderStatus);
  const isCancelled = order.status === 'CANCELLED';

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 w-full space-y-8 animate-in fade-in duration-300">
      {/* Header breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b">
        <div className="space-y-1">
          <Link href="/orders" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
            <ChevronLeft className="h-3 w-3" /> Back to History
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight">Order Details</h1>
          <p className="text-sm text-muted-foreground">
            Ordered on {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold tracking-mono select-all bg-muted px-2.5 py-1 rounded-lg text-muted-foreground">
            ID: {order.id}
          </span>
          <StatusBadge status={order.status} />
        </div>
      </div>

      {/* Stepper progress timeline tracker */}
      {isCancelled ? (
        <div className="border border-rose-200 bg-rose-50/20 dark:border-rose-900/30 dark:bg-rose-950/10 p-5 rounded-2xl flex items-start gap-3">
          <AlertTriangle className="h-6 w-6 text-rose-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm text-rose-800 dark:text-rose-300">Order Cancelled</h4>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              This order has been cancelled and will not be processed further. If payment was authorized, refunds are processed within 3-5 business days.
            </p>
          </div>
        </div>
      ) : (
        <div className="border rounded-2xl bg-card glass p-6 shadow-sm">
          <h2 className="text-base font-bold tracking-tight mb-6 flex items-center gap-2">
            <Truck className="h-5 w-5 text-primary" /> Delivery Progress
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {/* Process Line for Desktop */}
            <div className="hidden md:block absolute top-[18px] left-[12.5%] right-[12.5%] h-0.5 bg-gray-200 dark:bg-gray-800 -z-10">
              <div 
                className="h-full bg-primary transition-all duration-500" 
                style={{ width: `${(Math.max(0, currentStepIdx) / (steps.length - 1)) * 100}%` }}
              />
            </div>

            {steps.map((step, idx) => {
              const isCompleted = idx < currentStepIdx;
              const isActive = idx === currentStepIdx;
              const isFuture = idx > currentStepIdx;

              return (
                <div key={step.key} className="flex md:flex-col items-start md:items-center text-left md:text-center gap-4 md:gap-2">
                  {/* Step Bubble */}
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-full border-2 font-bold text-sm transition-all duration-300 shadow-sm flex-shrink-0",
                      isCompleted && "bg-primary border-primary text-primary-foreground",
                      isActive && "bg-background border-primary text-primary ring-4 ring-primary/20",
                      isFuture && "bg-background border-gray-200 dark:border-gray-800 text-muted-foreground"
                    )}
                  >
                    {isCompleted ? <CheckCircle className="h-5 w-5 text-current" /> : idx + 1}
                  </div>

                  {/* Step Titles */}
                  <div>
                    <h4 className={cn("font-bold text-sm leading-tight", isActive ? "text-primary font-extrabold" : "text-foreground")}>
                      {step.label}
                    </h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Grid: Address info & item lists */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {/* Left 2 cols: Ordered products list */}
        <div className="md:col-span-2 space-y-4">
          <div className="border rounded-2xl bg-card glass p-6 shadow-sm">
            <h2 className="text-base font-bold tracking-tight mb-4 flex items-center gap-2">
              <PackageOpen className="h-5 w-5 text-primary" /> Items in Order
            </h2>
            
            <div className="divide-y">
              {order.items.map((item: any) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4 items-center justify-between">
                  <div className="flex gap-4 items-center min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.product.images[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=100'}
                      alt={item.product.name}
                      className="h-14 w-14 object-cover object-center rounded-lg border flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate leading-snug">
                        <Link href={`/products/${item.product.slug}`} className="hover:text-primary transition-colors">
                          {item.product.name}
                        </Link>
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Qty: {item.quantity} &times; ${item.priceAtTime.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <span className="text-sm font-bold text-foreground flex-shrink-0 ml-3">
                    ${(item.priceAtTime * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right col: Shipping details & payment summary */}
        <div className="space-y-6">
          {/* Shipping detail info */}
          <div className="border rounded-2xl bg-card glass p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-base flex items-center gap-2 border-b pb-3">
              <MapPin className="h-4 w-4 text-primary" /> Delivery Address
            </h3>
            <div className="text-sm space-y-1 text-muted-foreground leading-relaxed">
              <p className="font-bold text-foreground">{order.user.name}</p>
              <p>Address lookup simulates from transaction payload:</p>
              <p className="italic text-xs mt-1 bg-muted p-2 rounded">
                User checkout details logged on Stripe verification webhook session metadata parameters.
              </p>
            </div>
          </div>

          {/* Pricing detail info */}
          <div className="border rounded-2xl bg-card glass p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-base flex items-center gap-2 border-b pb-3">
              <DollarSign className="h-4 w-4 text-primary" /> Cost Summary
            </h3>
            
            <div className="space-y-2 text-sm font-semibold">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="text-foreground">${(order.total > 150 ? order.total : order.total - 15).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="text-foreground">{order.total > 150 ? 'Free' : '$15.00'}</span>
              </div>
              <div className="flex justify-between text-base font-bold border-t pt-3 mt-1">
                <span>Total</span>
                <span className="text-primary text-lg font-black">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Inline fallback Link placeholder for TS compilation safety
import { StarHalf } from 'lucide-react';
