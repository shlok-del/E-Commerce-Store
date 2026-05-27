export type Role = 'ADMIN' | 'CUSTOMER';
export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export interface User {
    id: string;
    name: string;
    email: string;
    role: Role;
    createdAt: Date | string;
}
export interface Product {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    images: string[];
    isActive: boolean;
    createdAt: Date | string;
}
export interface OrderItem {
    id: string;
    orderId: string;
    productId: string;
    product?: Product;
    quantity: number;
    priceAtTime: number;
}
export interface Order {
    id: string;
    userId: string;
    user?: User;
    status: OrderStatus;
    total: number;
    createdAt: Date | string;
    items: OrderItem[];
}
export interface CartItem {
    id: string;
    cartId: string;
    productId: string;
    product?: Product;
    quantity: number;
}
export interface Cart {
    id: string;
    userId: string;
    items: CartItem[];
}
export interface Review {
    id: string;
    productId: string;
    product?: Product;
    userId: string;
    user?: User;
    rating: number;
    comment: string;
    createdAt: Date | string;
}
export interface DashboardStats {
    totalRevenue: number;
    totalOrders: number;
    totalUsers: number;
    topProducts: {
        id: string;
        name: string;
        salesCount: number;
        revenue: number;
        image: string;
    }[];
    monthlySales: {
        month: string;
        sales: number;
    }[];
}
