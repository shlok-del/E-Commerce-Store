'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { api } from '../../lib/api';
import { ProductCard } from '../../components/ProductCard';
import { Skeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';

export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL State values
  const category = searchParams.get('category') || 'all';
  const search = searchParams.get('search') || '';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const order = searchParams.get('order') || 'desc';
  const page = parseInt(searchParams.get('page') || '1');

  // Input states for filters
  const [searchInput, setSearchInput] = useState(search);
  const [minPrice, setMinPrice] = useState(minPriceParam);
  const [maxPrice, setMaxPrice] = useState(maxPriceParam);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Sync state with URL changes (e.g. from back button)
  useEffect(() => {
    setSearchInput(search);
    setMinPrice(minPriceParam);
    setMaxPrice(maxPriceParam);
  }, [search, minPriceParam, maxPriceParam]);

  // Fetch products query
  const { data: response, isLoading } = useQuery({
    queryKey: ['products', category, search, minPriceParam, maxPriceParam, sortBy, order, page],
    queryFn: () =>
      api.products.list({
        category,
        search,
        minPrice: minPriceParam ? parseFloat(minPriceParam) : undefined,
        maxPrice: maxPriceParam ? parseFloat(maxPriceParam) : undefined,
        sortBy,
        order: order as 'asc' | 'desc',
        page,
        limit: 8,
      }),
  });

  const products = response?.data || [];
  const pagination = response?.pagination || { page: 1, totalPages: 1, total: 0 };

  const updateFilters = (newParams: Record<string, string | number | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    
    // Always reset page when filters change
    if (!('page' in newParams)) {
      params.set('page', '1');
    }

    Object.entries(newParams).forEach(([key, val]) => {
      if (val === null || val === '') {
        params.delete(key);
      } else {
        params.set(key, String(val));
      }
    });

    router.push(`/products?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({ search: searchInput });
  };

  const handleApplyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({ minPrice, maxPrice });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setMinPrice('');
    setMaxPrice('');
    router.push('/products');
  };

  const categories = [
    { name: 'All Categories', slug: 'all' },
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Clothing', slug: 'clothing' },
    { name: 'Books', slug: 'books' },
    { name: 'Home', slug: 'home' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 w-full animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Product Catalog</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Showing {products.length} of {pagination.total} premium items.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder="Search products..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full h-10 pl-4 pr-10 rounded-xl border border-input bg-transparent text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Sort Select */}
          <div className="relative">
            <select
              value={`${sortBy}-${order}`}
              onChange={(e) => {
                const [sort, ord] = e.target.value.split('-');
                updateFilters({ sortBy: sort, order: ord });
              }}
              className="h-10 px-3 pr-8 rounded-xl border border-input bg-transparent text-sm font-semibold focus-visible:outline-none cursor-pointer appearance-none"
            >
              <option value="createdAt-desc">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
            <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>

          {/* Mobile Filter Toggle */}
          <Button
            variant="outline"
            className="md:hidden h-10 px-3 rounded-xl"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex gap-8 mt-8 items-start">
        {/* Sidebar Filters - Desktop */}
        <aside className="hidden md:block w-64 flex-shrink-0 space-y-6 sticky top-24">
          <div className="flex items-center justify-between border-b pb-4">
            <span className="font-bold text-base tracking-tight flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </span>
            {(category !== 'all' || search || minPriceParam || maxPriceParam) && (
              <button
                onClick={handleResetFilters}
                className="text-xs text-rose-600 hover:text-rose-800 hover:underline flex items-center gap-1 font-semibold"
              >
                <RotateCcw className="h-3 w-3" /> Clear
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-foreground">Category</h3>
            <div className="flex flex-col gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  onClick={() => updateFilters({ category: cat.slug })}
                  className={`text-left text-sm py-1.5 px-2.5 rounded-lg transition-colors font-medium ${
                    category === cat.slug
                      ? 'bg-primary/10 text-primary font-bold'
                      : 'text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div className="space-y-3 border-t pt-4">
            <h3 className="font-bold text-sm text-foreground">Price Range</h3>
            <form onSubmit={handleApplyPrice} className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full h-9 border rounded-lg px-2 text-xs bg-transparent focus-visible:outline-none"
                />
                <span className="text-muted-foreground text-xs">—</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full h-9 border rounded-lg px-2 text-xs bg-transparent focus-visible:outline-none"
                />
              </div>
              <Button type="submit" variant="outline" className="w-full h-9 text-xs">
                Apply Price
              </Button>
            </form>
          </div>
        </aside>

        {/* Mobile Filters Drawer Overlay */}
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 md:hidden flex justify-end">
            <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setShowMobileFilters(false)} />
            <div className="relative z-10 w-full max-w-xs bg-card border-l p-6 flex flex-col gap-6 animate-in slide-in-from-right duration-200">
              <div className="flex items-center justify-between border-b pb-4">
                <span className="font-bold text-lg">Filters</span>
                <button onClick={() => setShowMobileFilters(false)} className="text-sm font-semibold hover:underline">Close</button>
              </div>

              {/* Category Filter */}
              <div className="space-y-3">
                <h3 className="font-bold text-sm">Category</h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      onClick={() => {
                        updateFilters({ category: cat.slug });
                        setShowMobileFilters(false);
                      }}
                      className={`text-xs py-1.5 px-3 rounded-full border transition-colors ${
                        category === cat.slug
                          ? 'bg-primary border-primary text-primary-foreground font-bold'
                          : 'bg-transparent border-input text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="space-y-3 border-t pt-4">
                <h3 className="font-bold text-sm">Price Range</h3>
                <form 
                  onSubmit={(e) => {
                    handleApplyPrice(e);
                    setShowMobileFilters(false);
                  }}
                  className="space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full h-9 border rounded-lg px-2 text-xs bg-transparent"
                    />
                    <span className="text-muted-foreground text-xs">—</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full h-9 border rounded-lg px-2 text-xs bg-transparent"
                    />
                  </div>
                  <Button type="submit" variant="primary" className="w-full h-9 text-xs">
                    Apply Price
                  </Button>
                </form>
              </div>

              <Button variant="outline" className="w-full h-9 text-xs mt-auto" onClick={handleResetFilters}>
                Reset All Filters
              </Button>
            </div>
          </div>
        )}

        {/* Product Catalog Grid */}
        <div className="flex-1 space-y-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-4 border rounded-2xl p-5">
                  <Skeleton className="aspect-square w-full" />
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              type="search"
              title="No Products Found"
              description="No matching items correspond to your selection. Try adjusting filters or searching different keywords."
              actionText="Reset Search"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination Controls */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 border-t pt-8">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateFilters({ page: page - 1 })}
                    className="rounded-xl px-3"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>

                  <span className="text-sm font-semibold">
                    Page {page} of {pagination.totalPages}
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() => updateFilters({ page: page + 1 })}
                    className="rounded-xl px-3"
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
