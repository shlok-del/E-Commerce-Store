'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { toast } from '../../store/toastStore';
import { loginSchema } from '@store/validators';
import { ZodError } from 'zod';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, setAuth } = useAuthStore();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const redirectUrl = searchParams.get('redirect') || '/';

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'ADMIN') {
        router.push('/admin/dashboard');
      } else {
        router.push(redirectUrl);
      }
    }
  }, [user, router, redirectUrl]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFormErrors({});

    try {
      // Validate inputs
      loginSchema.parse(formData);

      // Call API
      const res = await api.auth.login(formData);
      
      // Store in auth store
      setAuth(res.user, res.accessToken);
      
      toast.success(`Welcome back, ${res.user.name}!`);
      if (res.user.role === 'ADMIN') {
        router.push('/admin/dashboard');
      } else {
        router.push(redirectUrl);
      }
    } catch (err: any) {
      if (err instanceof ZodError) {
        const errors: Record<string, string> = {};
        err.errors.forEach((e) => {
          errors[e.path[0] as string] = e.message;
        });
        setFormErrors(errors);
      } else {
        toast.error(err.message || 'Login failed. Please check credentials.');
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 w-full animate-in fade-in duration-300">
      <div className="max-w-md w-full space-y-8 border p-8 rounded-3xl bg-card glass shadow-xl">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight">Log In</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Or{' '}
            <Link href={`/register${redirectUrl !== '/' ? `?redirect=${encodeURIComponent(redirectUrl)}` : ''}`} className="font-semibold text-primary hover:underline">
              create a free account
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground uppercase">Email Address</label>
              <Input
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                error={!!formErrors.email}
                placeholder="you@example.com"
              />
              {formErrors.email && <p className="text-xs text-destructive font-semibold">{formErrors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground uppercase">Password</label>
              <Input
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                error={!!formErrors.password}
                placeholder="••••••••"
              />
              {formErrors.password && <p className="text-xs text-destructive font-semibold">{formErrors.password}</p>}
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full rounded-xl shadow-md"
            isLoading={isLoading}
          >
            Log In
          </Button>
        </form>
        
        <div className="border-t pt-4 text-center text-xs text-muted-foreground font-medium">
          <p>Demo Admin: <code className="select-all font-bold">admin@store.com</code> / <code className="select-all font-bold">Admin123!</code></p>
          <p className="mt-1">Demo Customer: <code className="select-all font-bold">user@store.com</code> / <code className="select-all font-bold">User123!</code></p>
        </div>
      </div>
    </div>
  );
}
