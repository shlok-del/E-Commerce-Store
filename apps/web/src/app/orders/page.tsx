'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Package, ArrowRight, Calendar, ShoppingBag, DollarSign } from 'lucide-react';
import { api } from '../../lib/api';
import { Skeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';

export default function OrdersHistoryPage() {
  const { data: response, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => api.orders.list(),
  });

  const orders = response?.data || [];

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 w-full space-y-6 animate-pulse">
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 w-full animate-in fade-in duration-300">
      <h1 className="text-3xl font-extrabold tracking-tight pb-6 border-b flex items-center gap-2">
        <Package className="h-8 w-8 text-primary" /> Order History
      </h1>

      {orders.length === 0 ? (
        <EmptyState
          type="orders"
          title="No Orders Placed Yet"
          description="It looks like you haven't placed any orders yet. Visit our product page to find something you like!"
          actionText="Start Shopping"
          onAction={() => window.location.href = '/products'}
        />
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order: any) => {
            const itemCount = order.items.reduce((sum: number, item: any) => sum + item.quantity, 0);

            return (
              <div
                key={order.id}
                className="border rounded-2xl bg-card glass hover:shadow-md transition-shadow p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Left: Info */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs tracking-mono font-bold select-all bg-muted px-2 py-0.5 rounded text-muted-foreground">
                      #{order.id.slice(0, 8)}...
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Ordered: {formatDate(order.createdAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <ShoppingBag className="h-4 w-4" />
                      Items: {itemCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      Total: <strong className="text-foreground">${order.total.toFixed(2)}</strong>
                    </span>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex-shrink-0 self-end md:self-auto">
                  <Link href={`/orders/${order.id}`}>
                    <Button variant="outline" className="rounded-xl flex items-center gap-2">
                      View Details
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
