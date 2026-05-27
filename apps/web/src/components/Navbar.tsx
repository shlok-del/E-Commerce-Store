'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShoppingCart, User as UserIcon, LogOut, LayoutDashboard, History, Menu, X, Search, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { Button } from './ui/Button';
import { api } from '../lib/api';
import { toast } from '../store/toastStore';

export function Navbar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, clearAuth } = useAuthStore();
  const { items, initializeCart, mergeGuestCart } = useCartStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Sync search input with URL search param
  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  // Load user cart on mount or login state change
  useEffect(() => {
    initializeCart(!!user);
    if (user) {
      mergeGuestCart();
    }
  }, [user, initializeCart, mergeGuestCart]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/products');
    }
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
      clearAuth();
      initializeCart(false);
      toast.success('Logged out successfully.');
      router.push('/');
    } catch (err: any) {
      toast.error(err.message || 'Logout failed.');
    }
    setUserDropdownOpen(false);
  };

  // Sum total quantities of items in the cart
  const cartBadgeCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-md glass">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center flex-shrink-0">
            <Link href="/" className="text-2xl font-black tracking-tighter bg-gradient-to-br from-violet-600 to-orange-500 bg-clip-text text-transparent hover:-translate-y-0.5 transition-transform duration-300">
              ThireNex<span className="text-foreground/80">.</span>
            </Link>
          </div>

          {/* Search bar - Desktop */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="Search premium products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-4 pr-10 rounded-full border border-input bg-transparent text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Action icons - Desktop */}
          <div className="hidden md:flex items-center gap-4">
            <Link href="/products" className="text-sm font-medium hover:text-primary transition-colors">
              Catalog
            </Link>
            
            {/* Cart Icon */}
            {user?.role !== 'ADMIN' && (
              <Link href="/cart" className="relative p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full hover-scale">
                <ShoppingCart className="h-6 w-6" />
                {cartBadgeCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground animate-pulse">
                    {cartBadgeCount}
                  </span>
                )}
              </Link>
            )}

            {/* User Dropdown / Auth Links */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-orange-500 text-white shadow-md font-bold text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold max-w-[120px] truncate">{user.name}</span>
                </button>

                {userDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setUserDropdownOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border bg-card p-2 shadow-xl glass z-20 animate-in fade-in-50 slide-in-from-top-2 duration-150">
                      <div className="px-3 py-2 border-b mb-1">
                        <p className="text-xs text-muted-foreground">Signed in as</p>
                        <p className="text-sm font-bold truncate">{user.email}</p>
                      </div>
                      
                      <Link
                        href="/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent transition-colors"
                      >
                        <History className="h-4 w-4" />
                        Order History
                      </Link>

                      {user.role === 'ADMIN' && (
                        <Link
                          href="/admin/dashboard"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-indigo-600 dark:text-indigo-400 font-semibold hover:bg-accent transition-colors"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin Console
                        </Link>
                      )}

                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors mt-1"
                      >
                        <LogOut className="h-4 w-4" />
                        Log Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">Log In</Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm">Register</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Hamburger Icon - Mobile */}
          <div className="flex md:hidden items-center gap-2">
            {user?.role !== 'ADMIN' && (
              <Link href="/cart" className="relative p-2 hover:bg-black/5 rounded-full">
                <ShoppingCart className="h-6 w-6" />
                {cartBadgeCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {cartBadgeCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t px-4 py-4 space-y-4 bg-background/95 glass">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-4 pr-10 rounded-xl border bg-transparent text-sm focus-visible:outline-none"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2">
              <Search className="h-4 w-4" />
            </button>
          </form>

          <div className="flex flex-col gap-2">
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-base font-semibold hover:bg-accent rounded-lg"
            >
              Catalog
            </Link>

            {user ? (
              <>
                <div className="px-3 py-2 border-b">
                  <p className="text-xs text-muted-foreground">Logged in as</p>
                  <p className="text-sm font-bold truncate">{user.name}</p>
                </div>
                <Link
                  href="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-accent rounded-lg"
                >
                  <History className="h-4 w-4" />
                  Order History
                </Link>
                {user.role === 'ADMIN' && (
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-accent rounded-lg font-bold text-indigo-600 dark:text-indigo-400"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg text-left"
                >
                  <LogOut className="h-4 w-4" />
                  Log Out
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-2 border-t">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">Log In</Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" className="w-full">Register</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
