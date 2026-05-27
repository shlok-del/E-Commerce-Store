'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { DollarSign, ClipboardList, Package, Users, BarChart3, TrendingUp } from 'lucide-react';
import { api } from '../../../lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Skeleton } from '../../../components/ui/Skeleton';

export default function AdminDashboardPage() {
  const { data: response, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.admin.getStats(),
    refetchInterval: 3000,
  });

  const stats = response?.data;
  const chartData = stats?.chartData || [];

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="space-y-2">
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  // Calculate the maximum revenue to scale the custom CSS bar chart
  const maxRevenue = Math.max(...chartData.map((d: any) => d.revenue), 100);

  const cards = [
    { title: 'Total Revenue', value: `$${stats?.totalRevenue.toFixed(2)}`, desc: 'Combined payment totals', icon: <DollarSign className="h-5 w-5 text-emerald-500" /> },
    { title: 'Total Orders', value: stats?.totalOrders, desc: 'Processed client packages', icon: <ClipboardList className="h-5 w-5 text-indigo-500" /> },
    { title: 'Total Products', value: stats?.totalProducts, desc: 'Active catalog inventory items', icon: <Package className="h-5 w-5 text-amber-500" /> },
    { title: 'Registered Users', value: stats?.totalUsers, desc: 'Customer accounts directory', icon: <Users className="h-5 w-5 text-sky-500" /> },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Overall statistics and business performance indicators.</p>
      </div>

      {/* Cards Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <Card key={i} className="glass">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-bold text-muted-foreground">{card.title}</CardTitle>
              {card.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{card.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sales Volume Graph */}
      <Card className="glass">
        <CardHeader className="border-b pb-4 mb-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-base font-bold">Revenue & Order Metrics</CardTitle>
              <CardDescription>6-month transaction tracking graph.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center border border-dashed rounded-xl">
              <TrendingUp className="h-10 w-10 text-muted-foreground stroke-[1.5] mb-2 animate-pulse" />
              <p className="text-sm text-muted-foreground">No historical graph data available yet.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Graphic Container */}
              <div className="flex items-end gap-3 h-64 border-b border-l pb-3 pl-3 pt-6">
                {chartData.map((d: any, idx: number) => {
                  const percentage = (d.revenue / maxRevenue) * 100;
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                      <div className="w-full relative flex flex-col justify-end h-full">
                        {/* Interactive tooltip */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col bg-slate-900 text-white text-[10px] p-2 rounded-lg shadow-xl whitespace-nowrap z-10 text-center font-semibold">
                          <span>Revenue: ${d.revenue.toFixed(2)}</span>
                          <span className="text-slate-400">Orders: {d.orders}</span>
                        </div>
                        
                        {/* Visual Bar */}
                        <div 
                          className="w-full bg-indigo-500/80 group-hover:bg-primary rounded-t-lg transition-all duration-300" 
                          style={{ height: `${Math.max(4, percentage)}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-muted-foreground mt-1">{d.month}</span>
                    </div>
                  );
                })}
              </div>
              
              {/* Legends */}
              <div className="flex gap-4 justify-center text-xs font-semibold text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 bg-indigo-500 rounded-sm" />
                  <span>Monthly Sales Revenue</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Orders Table */}
      <Card className="glass">
        <CardHeader className="border-b pb-4 mb-4">
          <CardTitle className="text-base font-bold">Recent Transactions</CardTitle>
          <CardDescription>Latest orders along with their payment modes.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-accent/50">
                <tr>
                  <th className="px-4 py-3 font-semibold rounded-tl-lg">Customer</th>
                  <th className="px-4 py-3 font-semibold">Payment Mode</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold rounded-tr-lg">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats?.recentOrders?.map((order: any) => (
                  <tr key={order.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3 font-medium">
                      <div className="flex flex-col">
                        <span>{order.user?.name}</span>
                        <span className="text-[10px] text-muted-foreground">{order.user?.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 bg-indigo-500/10 text-indigo-400 rounded-md text-xs font-black tracking-wider border border-indigo-500/20">
                        {order.paymentMethod || 'CARD'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-black text-primary">${order.total.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                        order.status === 'PROCESSING' || order.status === 'DELIVERED' 
                          ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                          : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {stats?.recentOrders?.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground text-sm">
                      No recent transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
