import { Router, Response, NextFunction, Request } from 'express';
import Stripe from 'stripe';
import { prisma } from '../lib/db';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';
import { checkoutSchema, updateOrderStatusSchema } from '@store/validators';
import { OrderStatus } from '@prisma/client';

const router = Router();

const stripeSecret = process.env.STRIPE_SECRET_KEY || 'sk_test_mock_secret_key_placeholder';
const stripe = new Stripe(stripeSecret, {
  apiVersion: '2023-10-16' as any,
});

// Helper for forward-only order status checks
const isValidStatusTransition = (current: OrderStatus, next: OrderStatus): boolean => {
  if (current === OrderStatus.DELIVERED || current === OrderStatus.CANCELLED) {
    return false;
  }
  if (next === OrderStatus.CANCELLED) {
    return true; // Cancel is allowed anytime before delivery
  }

  const progression = [
    OrderStatus.PENDING,
    OrderStatus.PROCESSING,
    OrderStatus.SHIPPED,
    OrderStatus.DELIVERED,
  ];

  const currentIndex = progression.indexOf(current);
  const nextIndex = progression.indexOf(next);

  return nextIndex === currentIndex + 1;
};

// GET /api/orders (User's own orders)
router.get('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/orders (Admin: all orders, filterable)
router.get('/admin/list', requireAdmin, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.query;
    const where: any = {};

    if (status && status !== 'all') {
      where.status = status as OrderStatus;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/:id (Order detail + items)
router.get('/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const role = req.user!.role;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Customer can only view their own order
    if (role !== 'ADMIN' && order.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this order.',
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/orders (Create from cart, auth required)
router.post('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const shippingDetails = checkoutSchema.parse(req.body);

    // Get user's cart
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your shopping cart is empty.',
      });
    }

    // Atomically check stock and decrement in a Prisma Transaction
    const result = await prisma.$transaction(async (tx) => {
      let orderTotal = 0;
      const itemsToCreate = [];

      for (const item of cart.items) {
        // Fetch product inside transaction with locks (or refresh check)
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product || !product.isActive) {
          throw new Error(`Product ${item.product.name} is no longer available.`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Only ${product.stock} available.`);
        }

        // Decrement stock
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });

        // Add to total
        orderTotal += product.price * item.quantity;
        itemsToCreate.push({
          productId: item.productId,
          quantity: item.quantity,
          priceAtTime: product.price,
        });
      }

      // Create Order
      const newOrder = await tx.order.create({
        data: {
          userId,
          status: OrderStatus.PENDING,
          paymentMethod: shippingDetails.paymentMethod,
          total: orderTotal,
          items: {
            createMany: {
              data: itemsToCreate,
            },
          },
        },
      });

      // Clear the CartItems
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    });

    // Create Stripe PaymentIntent for the total order amount
    const amountInCents = Math.round(result.total * 100);
    let clientSecret = 'mock_client_secret_for_local_testing';

    // Only attempt to hit Stripe if we have a real secret key and payment method is CARD
    if (shippingDetails.paymentMethod === 'CARD' && stripeSecret && !stripeSecret.includes('mock_secret_key') && !stripeSecret.includes('sk_test_51P')) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: 'usd',
        metadata: {
          orderId: result.id,
          userId: userId,
        },
      });
      clientSecret = paymentIntent.client_secret || clientSecret;
    } else {
      console.log(`[Local Checkout]: Bypassing Stripe PaymentIntent creation for Order ${result.id}`);
      // In mock mode, simulate a successful payment instantly
      await prisma.order.update({
        where: { id: result.id },
        data: { status: OrderStatus.PROCESSING }
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Order created and payment session initialized.',
      orderId: result.id,
      total: result.total,
      clientSecret: clientSecret,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Failed to place order.',
    });
  }
});

// PATCH /api/orders/:id/status (Admin only)
router.patch('/:id/status', requireAdmin, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = updateOrderStatusSchema.parse(req.body);

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Check status transition validity
    if (!isValidStatusTransition(order.status, status as OrderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${order.status} to ${status}. Orders can only move forward, or be cancelled.`,
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status: status as OrderStatus },
    });

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status}.`,
      data: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/orders/webhook (Stripe Webhook handler, raw body required)
router.post(
  '/webhook',
  async (req: Request, res: Response) => {
    const signature = req.headers['stripe-signature'] as string;
    let event: Stripe.Event;

    try {
      if (!signature) {
        throw new Error('Missing stripe-signature header');
      }

      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET || ''
      );
    } catch (err: any) {
      console.error(`[Stripe Webhook Error]: ${err.message}`);
      // Fallback in development/testing mode: if we are testing locally without the CLI webhook,
      // allow simple testing payload processing if signature is missing/unverified.
      if (process.env.NODE_ENV !== 'production' && req.body.type) {
        console.warn('[Stripe Webhook Warning]: Running in Dev without webhook signature validation.');
        event = req.body;
      } else {
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }
    }

    // Handle the payment_intent.succeeded event
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const orderId = paymentIntent.metadata.orderId;

      if (orderId) {
        try {
          // Update order status to PROCESSING upon payment confirmation
          await prisma.order.update({
            where: { id: orderId },
            data: { status: OrderStatus.PROCESSING },
          });
          console.log(`[Stripe Webhook Success]: Order ${orderId} status set to PROCESSING.`);
        } catch (dbErr) {
          console.error(`[Stripe Webhook DB Error]: Failed to update order ${orderId}:`, dbErr);
        }
      }
    }

    return res.status(200).json({ received: true });
  }
);

export default router;
