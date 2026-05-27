'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, User, ShieldAlert, Calendar } from 'lucide-react';
import { api } from '../../../lib/api';
import { Skeleton } from '../../../components/ui/Skeleton';
import { Badge } from '../../../components/ui/Badge';

export default function AdminUsersPage() {
  const { data: response, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.admin.getUsers(),
  });

  const users = response?.data || [];

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="border-b pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Registered Users</h1>
        <p className="text-sm text-muted-foreground mt-1">Directory of customer accounts and administrators.</p>
      </div>

      {users.length === 0 ? (
        <div className="border border-dashed rounded-2xl p-12 text-center text-muted-foreground">
          <Users className="h-12 w-12 mx-auto stroke-[1.5] mb-2 text-muted-foreground" />
          <p className="font-bold text-sm">No registered user accounts found.</p>
        </div>
      ) : (
        <div className="border rounded-2xl overflow-hidden bg-card glass shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100/50 dark:bg-slate-900/50 border-b text-xs uppercase font-bold text-muted-foreground">
                  <th className="p-4">User</th>
                  <th className="p-4">Email</th>
                  <th className="p-4 text-center">Role</th>
                  <th className="p-4 text-right">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {users.map((item: any) => (
                  <tr key={item.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors font-medium">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                          {item.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-foreground">{item.name}</span>
                      </div>
                    </td>
                    <td className="p-4 select-all">{item.email}</td>
                    <td className="p-4 text-center">
                      {item.role === 'ADMIN' ? (
                        <Badge variant="destructive" className="capitalize px-2.5 py-0.5 font-bold tracking-wide">
                          <ShieldAlert className="h-3 w-3 mr-1" /> Admin
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="capitalize px-2.5 py-0.5 font-bold tracking-wide">
                          <User className="h-3 w-3 mr-1" /> Customer
                        </Badge>
                      )}
                    </td>
                    <td className="p-4 text-right text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(item.createdAt)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
