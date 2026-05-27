'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { toast } from '../../store/toastStore';
import { LayoutDashboard, ShoppingBag, ClipboardList, Users, ArrowLeft, Menu, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isInitialized } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isInitialized) {
      if (!user) {
        toast.error('Access denied. Please log in first.');
        router.push('/login?redirect=' + encodeURIComponent(pathname));
      } else if (user.role !== 'ADMIN') {
        toast.error('Unauthorized access. Admin privileges required.');
        router.push('/');
      }
    }
  }, [user, isInitialized, pathname, router]);

  if (!isInitialized || !user || user.role !== 'ADMIN') {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-semibold text-muted-foreground animate-pulse">Checking credentials...</p>
        </div>
      </div>
    );
  }

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
    { name: 'Products', path: '/admin/products', icon: <ShoppingBag className="h-5 w-5" /> },
    { name: 'Orders', path: '/admin/orders', icon: <ClipboardList className="h-5 w-5" /> },
    { name: 'Users', path: '/admin/users', icon: <Users className="h-5 w-5" /> },
  ];

  return (
    <div className="flex-grow flex min-h-[calc(100vh-64px)] relative bg-slate-50 dark:bg-slate-950/20">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r bg-card p-4 space-y-6">
        <div className="px-3 py-2 border-b">
          <h2 className="font-extrabold text-base tracking-tight uppercase text-muted-foreground">Admin Console</h2>
        </div>

        <nav className="flex-1 space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                pathname === item.path
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground"
              )}
            >
              {item.icon}
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="border-t pt-4">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Site
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Toggle Header */}
      <div className="md:hidden absolute top-4 left-4 z-20">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 border rounded-xl bg-card shadow-md flex items-center justify-center"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64 bg-card p-6 flex flex-col justify-between border-r animate-in slide-in-from-left duration-200">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-4">
                <span className="font-extrabold text-sm uppercase text-muted-foreground">Console</span>
                <button onClick={() => setSidebarOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {menuItems.map((item) => (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                      pathname === item.path
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground"
                    )}
                  >
                    {item.icon}
                    {item.name}
                  </Link>
                ))}
              </nav>
            </div>

            <Link
              href="/"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:bg-accent transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Site
            </Link>
          </div>
        </div>
      )}

      {/* Content panel */}
      <main className="flex-1 p-6 md:p-8 overflow-x-hidden md:pl-8 pt-16 md:pt-8 w-full">
        {children}
      </main>
    </div>
  );
}
