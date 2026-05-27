"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../lib/db");
const validators_1 = require("@store/validators");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Helper to get or create cart for user
const getOrCreateCart = async (userId) => {
    return await db_1.prisma.cart.upsert({
        where: { userId },
        create: { userId },
        update: {},
        include: {
            items: {
                include: {
                    product: true,
                },
            },
        },
    });
};
// GET /api/cart (Auth required)
router.get('/', auth_1.requireAuth, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const cart = await getOrCreateCart(userId);
        return res.status(200).json({
            success: true,
            data: cart,
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/cart/items (Add item)
router.post('/items', auth_1.requireAuth, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const validatedData = validators_1.cartItemSchema.parse(req.body);
        const product = await db_1.prisma.product.findUnique({
            where: { id: validatedData.productId },
        });
        if (!product || !product.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Product not found or is currently inactive.',
            });
        }
        if (product.stock < validatedData.quantity) {
            return res.status(400).json({
                success: false,
                message: `Insufficient stock. Only ${product.stock} items left.`,
            });
        }
        const cart = await getOrCreateCart(userId);
        // Check if product is already in cart
        const existingItem = cart.items.find((item) => item.productId === validatedData.productId);
        let updatedCartItem;
        if (existingItem) {
            const newQuantity = existingItem.quantity + validatedData.quantity;
            if (product.stock < newQuantity) {
                return res.status(400).json({
                    success: false,
                    message: `Cannot add more. Combined cart quantity (${newQuantity}) exceeds stock (${product.stock}).`,
                });
            }
            updatedCartItem = await db_1.prisma.cartItem.update({
                where: { id: existingItem.id },
                data: { quantity: newQuantity },
                include: { product: true },
            });
        }
        else {
            updatedCartItem = await db_1.prisma.cartItem.create({
                data: {
                    cartId: cart.id,
                    productId: validatedData.productId,
                    quantity: validatedData.quantity,
                },
                include: { product: true },
            });
        }
        return res.status(200).json({
            success: true,
            message: 'Item added to cart successfully.',
            data: updatedCartItem,
        });
    }
    catch (error) {
        next(error);
    }
});
// PATCH /api/cart/items/:id (Update quantity)
router.patch('/items/:id', auth_1.requireAuth, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { id } = req.params; // cartItem ID
        const { quantity } = req.body;
        if (typeof quantity !== 'number' || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a positive number.',
            });
        }
        // Verify cart item ownership
        const cartItem = await db_1.prisma.cartItem.findUnique({
            where: { id },
            include: {
                cart: true,
                product: true,
            },
        });
        if (!cartItem || cartItem.cart.userId !== userId) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found or unauthorized.',
            });
        }
        // Verify stock availability
        if (cartItem.product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: `Insufficient stock. Only ${cartItem.product.stock} items left.`,
            });
        }
        const updatedItem = await db_1.prisma.cartItem.update({
            where: { id },
            data: { quantity },
            include: { product: true },
        });
        return res.status(200).json({
            success: true,
            message: 'Cart item updated successfully.',
            data: updatedItem,
        });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/cart/items/:id (Remove item)
router.delete('/items/:id', auth_1.requireAuth, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        // Verify cart item ownership
        const cartItem = await db_1.prisma.cartItem.findUnique({
            where: { id },
            include: { cart: true },
        });
        if (!cartItem || cartItem.cart.userId !== userId) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found or unauthorized.',
            });
        }
        await db_1.prisma.cartItem.delete({
            where: { id },
        });
        return res.status(200).json({
            success: true,
            message: 'Item removed from cart successfully.',
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
