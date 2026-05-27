'use client';

import React from 'react';
import { ShoppingBag, Package, Search } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  type: 'cart' | 'orders' | 'search';
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

export function EmptyState({ type, title, description, actionText, onAction }: EmptyStateProps) {
  const icons = {
    cart: <ShoppingBag className="h-16 w-16 text-indigo-500 stroke-[1.5]" />,
    orders: <Package className="h-16 w-16 text-indigo-500 stroke-[1.5]" />,
    search: <Search className="h-16 w-16 text-indigo-500 stroke-[1.5]" />,
  };

  return (
    <div className="flex flex-col items-center justify-center text-center p-8 border border-dashed rounded-3xl bg-card/50 dark:bg-card/20 glass max-w-lg mx-auto my-8 animate-in fade-in duration-300">
      <div className="flex items-center justify-center w-24 h-24 rounded-full bg-indigo-50 dark:bg-indigo-950/30 mb-6">
        {icons[type]}
      </div>
      <h3 className="text-xl font-bold tracking-tight mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mb-6">{description}</p>
      {actionText && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
}
