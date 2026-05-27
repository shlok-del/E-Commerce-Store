import { z } from 'zod';
export declare const registerSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    password: string;
}, {
    name: string;
    email: string;
    password: string;
}>;
export type RegisterInput = z.infer<typeof registerSchema>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export type LoginInput = z.infer<typeof loginSchema>;
export declare const productSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodString;
    price: z.ZodNumber;
    stock: z.ZodNumber;
    category: z.ZodString;
    images: z.ZodArray<z.ZodString, "many">;
    isActive: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    images: string[];
    isActive: boolean;
}, {
    name: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    images: string[];
    isActive?: boolean | undefined;
}>;
export type ProductInput = z.infer<typeof productSchema>;
export declare const reviewSchema: z.ZodObject<{
    rating: z.ZodNumber;
    comment: z.ZodString;
}, "strip", z.ZodTypeAny, {
    rating: number;
    comment: string;
}, {
    rating: number;
    comment: string;
}>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export declare const cartItemSchema: z.ZodObject<{
    productId: z.ZodString;
    quantity: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    productId: string;
    quantity: number;
}, {
    productId: string;
    quantity: number;
}>;
export type CartItemInput = z.infer<typeof cartItemSchema>;
export declare const checkoutSchema: z.ZodObject<{
    name: z.ZodString;
    addressLine1: z.ZodString;
    addressLine2: z.ZodOptional<z.ZodString>;
    city: z.ZodString;
    state: z.ZodString;
    postalCode: z.ZodString;
    country: z.ZodString;
    paymentMethod: z.ZodDefault<z.ZodEnum<["CARD", "COD", "UPI"]>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    addressLine1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    paymentMethod: "CARD" | "COD" | "UPI";
    addressLine2?: string | undefined;
}, {
    name: string;
    addressLine1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    addressLine2?: string | undefined;
    paymentMethod?: "CARD" | "COD" | "UPI" | undefined;
}>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export declare const updateOrderStatusSchema: z.ZodObject<{
    status: z.ZodEnum<["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]>;
}, "strip", z.ZodTypeAny, {
    status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
}, {
    status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
}>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
