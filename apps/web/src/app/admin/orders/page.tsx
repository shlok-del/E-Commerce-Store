'use client';

import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ClipboardList, ArrowUpDown, ChevronDown, Check, X, Ban } from 'lucide-react';
import { api } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';
import { Skeleton } from '../../../components/ui/Skeleton';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { toast } from '../../../store/toastStore';
import { OrderStatus } from '@store/types';

export default function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // 1. Fetch Orders List
  const { data: ordersRes, isLoading, refetch } = useQuery({
    queryKey: ['admin-orders', statusFilter],
    queryFn: () => api.orders.adminList(statusFilter),
  });

  const orders = ordersRes?.data || [];

  // Update Order Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      api.orders.updateStatus(id, { status }),
    onSuccess: () => {
      toast.success('Order status updated successfully.');
      refetch();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to update order status.');
    },
  });

  const handleStatusChange = (orderId: string, newStatus: string) => {
    if (!newStatus) return;
    updateStatusMutation.mutate({ id: orderId, status: newStatus as OrderStatus });
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getAvailableTransitions = (currentStatus: OrderStatus): OrderStatus[] => {
    switch (currentStatus) {
      case 'PENDING':
        return ['PROCESSING', 'CANCELLED'];
      case 'PROCESSING':
        return ['SHIPPED', 'CANCELLED'];
      case 'SHIPPED':
        return ['DELIVERED', 'CANCELLED'];
      case 'DELIVERED':
      case 'CANCELLED':
      default:
        return []; // terminal states
    }
  };

  const filterTabs = [
    { label: 'All Orders', value: 'all' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Processing', value: 'PROCESSING' },
    { label: 'Shipped', value: 'SHIPPED' },
    { label: 'Delivered', value: 'DELIVERED' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="border-b pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage client shipments, state transitions and cancellations.</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
              statusFilter === tab.value
                ? 'bg-primary border-primary text-primary-foreground shadow-sm'
                : 'bg-transparent border-input text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : orders.length === 0 ? (
        <div className="border border-dashed rounded-2xl p-12 text-center text-muted-foreground">
          <ClipboardList className="h-12 w-12 mx-auto stroke-[1.5] mb-2 text-muted-foreground" />
          <p className="font-bold text-sm">No orders matching selection.</p>
        </div>
      ) : (
        <div className="border rounded-2xl overflow-hidden bg-card glass shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100/50 dark:bg-slate-900/50 border-b text-xs uppercase font-bold text-muted-foreground">
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Total</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Transition Status</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {orders.map((order: any) => {
                  const itemCount = order.items.reduce((sum: number, i: any) => sum + i.quantity, 0);
                  const transitions = getAvailableTransitions(order.status as OrderStatus);

                  return (
                    <tr key={order.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors font-medium">
                      <td className="p-4 select-all font-bold tracking-mono text-xs">
                        #{order.id.slice(0, 8)}...
                      </td>
                      <td className="p-4">{formatDate(order.createdAt)}</td>
                      <td className="p-4">
                        <p className="font-bold">{order.user.name}</p>
                        <p className="text-xs text-muted-foreground">{order.user.email}</p>
                      </td>
                      <td className="p-4">{itemCount} items</td>
                      <td className="p-4 font-bold">${order.total.toFixed(2)}</td>
                      <td className="p-4 text-center">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="p-4 text-right">
                        {transitions.length > 0 ? (
                          <div className="relative inline-block text-left">
                            <select
                              value=""
                              onChange={(e) => handleStatusChange(order.id, e.target.value)}
                              className="h-9 px-3 pr-8 rounded-lg border border-input bg-transparent text-xs font-bold focus-visible:outline-none cursor-pointer appearance-none"
                              disabled={updateStatusMutation.isPending}
                            >
                              <option value="" disabled>Move to...</option>
                              {transitions.map((status) => (
                                <option key={status} value={status}>
                                  {status.toLowerCase()}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic font-semibold flex items-center justify-end gap-1">
                            <Ban className="h-3 w-3" /> Terminal State
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
