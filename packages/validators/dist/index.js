"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatusSchema = exports.checkoutSchema = exports.cartItemSchema = exports.reviewSchema = exports.productSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    email: zod_1.z.string().email('Please enter a valid email address'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Please enter a valid email address'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.productSchema = zod_1.z.object({
    name: zod_1.z.string().min(3, 'Name must be at least 3 characters'),
    description: zod_1.z.string().min(10, 'Description must be at least 10 characters'),
    price: zod_1.z.number().positive('Price must be a positive number'),
    stock: zod_1.z.number().int('Stock must be an integer').nonnegative('Stock cannot be negative'),
    category: zod_1.z.string().min(1, 'Category is required'),
    images: zod_1.z.array(zod_1.z.string().url('Invalid image URL')).min(1, 'At least one image is required'),
    isActive: zod_1.z.boolean().optional().default(true),
});
exports.reviewSchema = zod_1.z.object({
    rating: zod_1.z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
    comment: zod_1.z.string().min(5, 'Comment must be at least 5 characters'),
});
exports.cartItemSchema = zod_1.z.object({
    productId: zod_1.z.string().uuid('Invalid product ID'),
    quantity: zod_1.z.number().int().positive('Quantity must be a positive integer'),
});
exports.checkoutSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Full name is required'),
    addressLine1: zod_1.z.string().min(5, 'Address is required'),
    addressLine2: zod_1.z.string().optional(),
    city: zod_1.z.string().min(2, 'City is required'),
    state: zod_1.z.string().min(2, 'State/Province is required'),
    postalCode: zod_1.z.string().min(3, 'Postal code is required'),
    country: zod_1.z.string().min(2, 'Country is required'),
    paymentMethod: zod_1.z.enum(['CARD', 'COD', 'UPI']).default('CARD'),
});
exports.updateOrderStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'], {
        errorMap: () => ({ message: 'Invalid order status' }),
    }),
});
