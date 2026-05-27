'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { api } from '../../lib/api';
import { toast } from '../../store/toastStore';
import { checkoutSchema } from '@store/validators';
import { ZodError } from 'zod';
import { ShieldAlert, CheckCircle, CreditCard, Banknote, Smartphone } from 'lucide-react';

const stripePublicKey = process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY || '';
// Initialize Stripe. If public key is missing or mock, loadStripe will handle it, or we bypass.
const stripePromise = stripePublicKey && !stripePublicKey.startsWith('pk_test_mock')
  ? loadStripe(stripePublicKey)
  : null;

export default function CheckoutPage() {
  const { user } = useAuthStore();
  const { items } = useCartStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      toast.info('Please log in to proceed with checkout.');
      router.push('/login?redirect=/checkout');
    } else if (items.length === 0) {
      toast.info('Your cart is empty.');
      router.push('/products');
    }
  }, [user, items, router]);

  if (!user || items.length === 0) {
    return null;
  }

  // Wrap CheckoutForm with Stripe Elements provider if stripePromise exists.
  // Otherwise, render CheckoutForm directly in Test/Demo Mode.
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full animate-in fade-in duration-300">
      <h1 className="text-3xl font-extrabold tracking-tight pb-6 border-b">Checkout</h1>

      {stripePromise ? (
        <Elements stripe={stripePromise}>
          <CheckoutFormWithStripe />
        </Elements>
      ) : (
        <CheckoutForm isStripeEnabled={false} stripe={null} elements={null} />
      )}
    </div>
  );
}

function CheckoutFormWithStripe() {
  const stripe = useStripe();
  const elements = useElements();
  return <CheckoutForm isStripeEnabled={true} stripe={stripe} elements={elements} />;
}

function CheckoutForm({ isStripeEnabled, stripe, elements }: { isStripeEnabled: boolean; stripe: any; elements: any }) {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    paymentMethod: 'CARD' as 'CARD' | 'COD' | 'UPI',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 150 ? 0 : 15;
  const total = subtotal + shipping;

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

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setFormErrors({});

    try {
      // 1. Validate Form Inputs using Zod checkoutSchema
      checkoutSchema.parse(formData);

      // 2. Submit Order Details to DB (Creates order in PENDING status & Stripe PaymentIntent)
      const orderRes = await api.orders.create(formData);
      const { orderId, clientSecret } = orderRes;

      if (formData.paymentMethod === 'CARD' && isStripeEnabled && stripe && elements) {
        // 3. Confirm card payment using Stripe SDK
        const cardElement = elements.getElement(CardElement);
        if (!cardElement) {
          throw new Error('Stripe credit card field is not initialized.');
        }

        const paymentResult = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: formData.name,
              address: {
                line1: formData.addressLine1,
                line2: formData.addressLine2 || undefined,
                city: formData.city,
                state: formData.state,
                postal_code: formData.postalCode,
                country: formData.country,
              },
            },
          },
        });

        if (paymentResult.error) {
          throw new Error(paymentResult.error.message || 'Payment confirmation failed.');
        }

        if (paymentResult.paymentIntent?.status === 'succeeded') {
          // Stripe webhook will update status, but we redirect the client immediately.
          toast.success('Payment succeeded! Your order is being processed.');
          await clearCart(true);
          router.push(`/order-confirmation/${orderId}`);
        } else {
          throw new Error('Payment was not completed successfully.');
        }
      } else {
        // Stripe integration is not active OR the user selected COD/UPI
        console.log(`[Checkout]: Processing order via ${formData.paymentMethod}`);
        
        setTimeout(async () => {
          toast.success('Order completed successfully!');
          await clearCart(true);
          router.push(`/order-confirmation/${orderId}`);
        }, 1500);
      }
    } catch (err: any) {
      if (err instanceof ZodError) {
        const errors: Record<string, string> = {};
        err.errors.forEach((e) => {
          errors[e.path[0] as string] = e.message;
        });
        setFormErrors(errors);
        toast.error('Please fix the validation errors in the shipping form.');
      } else {
        toast.error(err.message || 'An error occurred during checkout.');
      }
      setIsProcessing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8 items-start">
      {/* Left Column: Shipping Address & Payment Form */}
      <form onSubmit={handleFormSubmit} className="lg:col-span-2 space-y-6">
        {/* Shipping Panel */}
        <div className="border rounded-2xl bg-card glass p-6 space-y-4">
          <h2 className="text-lg font-bold tracking-tight">Shipping Address</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Full Name</label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                error={!!formErrors.name}
                placeholder="John Doe"
                required
              />
              {formErrors.name && <p className="text-xs text-destructive font-semibold">{formErrors.name}</p>}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Address Line 1</label>
              <Input
                name="addressLine1"
                value={formData.addressLine1}
                onChange={handleInputChange}
                error={!!formErrors.addressLine1}
                placeholder="123 Main St"
                required
              />
              {formErrors.addressLine1 && <p className="text-xs text-destructive font-semibold">{formErrors.addressLine1}</p>}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Address Line 2 (Optional)</label>
              <Input
                name="addressLine2"
                value={formData.addressLine2}
                onChange={handleInputChange}
                placeholder="Apt, Suite, Building"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground uppercase">City</label>
              <Input
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                error={!!formErrors.city}
                placeholder="New York"
                required
              />
              {formErrors.city && <p className="text-xs text-destructive font-semibold">{formErrors.city}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground uppercase">State / Province</label>
              <Input
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                error={!!formErrors.state}
                placeholder="NY"
                required
              />
              {formErrors.state && <p className="text-xs text-destructive font-semibold">{formErrors.state}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground uppercase">Postal Code</label>
              <Input
                name="postalCode"
                value={formData.postalCode}
                onChange={handleInputChange}
                error={!!formErrors.postalCode}
                placeholder="10001"
                required
              />
              {formErrors.postalCode && <p className="text-xs text-destructive font-semibold">{formErrors.postalCode}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground uppercase">Country</label>
              <Input
                name="country"
                value={formData.country}
                onChange={handleInputChange}
                error={!!formErrors.country}
                placeholder="United States"
                required
              />
              {formErrors.country && <p className="text-xs text-destructive font-semibold">{formErrors.country}</p>}
            </div>
          </div>
        </div>

        {/* Payment Panel */}
        <div className="border rounded-2xl bg-card glass p-6 space-y-6">
          <h2 className="text-lg font-bold tracking-tight">Payment Method</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, paymentMethod: 'CARD' })}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                formData.paymentMethod === 'CARD' ? 'bg-primary/10 border-primary text-primary shadow-md' : 'hover:bg-accent text-muted-foreground'
              }`}
            >
              <CreditCard className="h-6 w-6" />
              <span className="text-sm font-bold">Credit Card</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, paymentMethod: 'UPI' })}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                formData.paymentMethod === 'UPI' ? 'bg-primary/10 border-primary text-primary shadow-md' : 'hover:bg-accent text-muted-foreground'
              }`}
            >
              <Smartphone className="h-6 w-6" />
              <span className="text-sm font-bold">UPI</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, paymentMethod: 'COD' })}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                formData.paymentMethod === 'COD' ? 'bg-primary/10 border-primary text-primary shadow-md' : 'hover:bg-accent text-muted-foreground'
              }`}
            >
              <Banknote className="h-6 w-6" />
              <span className="text-sm font-bold">Cash on Delivery</span>
            </button>
          </div>

          {formData.paymentMethod === 'CARD' ? (
            isStripeEnabled ? (
            <div className="space-y-4">
              <div className="p-3 border rounded-xl bg-background">
                <CardElement
                  options={{
                    style: {
                      base: {
                        fontSize: '14px',
                        color: '#424770',
                        '::placeholder': { color: '#aab7c4' },
                        fontFamily: 'Inter, sans-serif',
                      },
                      invalid: { color: '#ef4444' },
                    },
                  }}
                />
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed flex items-center gap-1">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                Payments processed securely by Stripe with 256-bit encryption.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/30 dark:border-amber-900/40 dark:bg-amber-950/10 flex items-start gap-2.5">
                <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-sm text-amber-800 dark:text-amber-300">Stripe Public Key Missing</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                    No active Stripe configuration was detected in the client workspace environment. System has defaulted to **Developer Test Mode**. Click submit below to confirm your order without credentials.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 border rounded-xl bg-gray-50/50 dark:bg-slate-900/50">
                <CreditCard className="h-5 w-5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground font-semibold">Simulated Stripe Credit Card Transaction</span>
              </div>
            </div>
          )) : (
            <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 flex items-center gap-3">
              {formData.paymentMethod === 'UPI' ? <Smartphone className="h-5 w-5 text-primary" /> : <Banknote className="h-5 w-5 text-primary" />}
              <span className="text-sm font-semibold">
                You have selected {formData.paymentMethod === 'UPI' ? 'UPI' : 'Cash on Delivery'}. No payment is required right now.
              </span>
            </div>
          )}
        </div>

        {/* Submit button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full rounded-xl shadow-lg"
          isLoading={isProcessing}
        >
          Place Order (${total.toFixed(2)})
        </Button>
      </form>

      {/* Right Column: Checkout Summary Panel */}
      <div className="space-y-6">
        <div className="border rounded-2xl bg-card glass p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight border-b pb-4">Order Summary</h2>

          {/* Cart items preview */}
          <div className="divide-y max-h-60 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="py-3 first:pt-0 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <span className="text-sm font-bold text-foreground">
                  ${(item.product.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Pricing detail */}
          <div className="space-y-2 border-t pt-4 text-sm font-semibold">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="text-foreground">${subtotal.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between text-muted-foreground">
              <span>Shipping</span>
              <span className="text-foreground">{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>

            <div className="flex justify-between text-base font-bold border-t pt-4 mt-2">
              <span>Total</span>
              <span className="text-primary text-xl font-black">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
