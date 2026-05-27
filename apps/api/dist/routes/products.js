"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../lib/db");
const validators_1 = require("@store/validators");
const auth_1 = require("../middleware/auth");
const upload_1 = require("../lib/upload");
const router = (0, express_1.Router)();
// Slug helper function
const slugify = (text) => {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');
};
// GET /api/products (Public, paginated, filterable)
router.get('/', async (req, res, next) => {
    try {
        const { category, minPrice, maxPrice, search, sortBy, order, page, limit } = req.query;
        const pageNum = parseInt(page) || 1;
        const limitNum = parseInt(limit) || 12;
        const skip = (pageNum - 1) * limitNum;
        // Filters object
        const where = { isActive: true };
        if (category && category !== 'all') {
            where.category = {
                equals: category,
                mode: 'insensitive'
            };
        }
        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice)
                where.price.gte = parseFloat(minPrice);
            if (maxPrice)
                where.price.lte = parseFloat(maxPrice);
        }
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } }
            ];
        }
        // Sort options
        let orderBy = { createdAt: 'desc' };
        if (sortBy === 'price') {
            orderBy = { price: order === 'desc' ? 'desc' : 'asc' };
        }
        else if (sortBy === 'rating') {
            // Note: prisma cannot easily sort by average of relational aggregate, 
            // we'll fetch products and sort them if needed, or sort by createdAt.
            // We default to sorting by createdAt.
            orderBy = { createdAt: 'desc' };
        }
        const [products, total] = await Promise.all([
            db_1.prisma.product.findMany({
                where,
                orderBy,
                skip,
                take: limitNum,
                include: {
                    reviews: {
                        select: { rating: true }
                    }
                }
            }),
            db_1.prisma.product.count({ where })
        ]);
        // Format products to include average rating and review count
        const formattedProducts = products.map((product) => {
            const reviewCount = product.reviews.length;
            const averageRating = reviewCount > 0
                ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount
                : 0;
            return {
                ...product,
                averageRating,
                reviewCount,
            };
        });
        return res.status(200).json({
            success: true,
            data: formattedProducts,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/products/:slug (Public, single product with reviews)
router.get('/:slug', async (req, res, next) => {
    try {
        const { slug } = req.params;
        const product = await db_1.prisma.product.findUnique({
            where: { slug },
            include: {
                reviews: {
                    include: {
                        user: {
                            select: { id: true, name: true }
                        }
                    },
                    orderBy: { createdAt: 'desc' }
                }
            }
        });
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
        }
        const reviewCount = product.reviews.length;
        const averageRating = reviewCount > 0
            ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount
            : 0;
        return res.status(200).json({
            success: true,
            data: {
                ...product,
                averageRating,
                reviewCount,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/products (Admin only)
router.post('/', auth_1.requireAdmin, async (req, res, next) => {
    try {
        const validatedData = validators_1.productSchema.parse(req.body);
        let slug = slugify(validatedData.name);
        // Ensure slug uniqueness
        const existingProduct = await db_1.prisma.product.findUnique({
            where: { slug },
        });
        if (existingProduct) {
            slug = `${slug}-${Date.now()}`;
        }
        const product = await db_1.prisma.product.create({
            data: {
                ...validatedData,
                slug,
            },
        });
        return res.status(201).json({
            success: true,
            message: 'Product created successfully.',
            data: product,
        });
    }
    catch (error) {
        next(error);
    }
});
// PUT /api/products/:id (Admin only)
router.put('/:id', auth_1.requireAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const validatedData = validators_1.productSchema.parse(req.body);
        const existingProduct = await db_1.prisma.product.findUnique({
            where: { id },
        });
        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
        }
        // Generate new slug if name is updated
        let slug = existingProduct.slug;
        if (existingProduct.name !== validatedData.name) {
            slug = slugify(validatedData.name);
            const slugExists = await db_1.prisma.product.findUnique({
                where: { slug },
            });
            if (slugExists && slugExists.id !== id) {
                slug = `${slug}-${Date.now()}`;
            }
        }
        const updatedProduct = await db_1.prisma.product.update({
            where: { id },
            data: {
                ...validatedData,
                slug,
            },
        });
        return res.status(200).json({
            success: true,
            message: 'Product updated successfully.',
            data: updatedProduct,
        });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/products/:id (Admin only)
router.delete('/:id', auth_1.requireAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await db_1.prisma.product.findUnique({
            where: { id },
        });
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
        }
        // Check for active (non-delivered, non-cancelled) orders containing this product
        const activeOrderWithProduct = await db_1.prisma.orderItem.findFirst({
            where: {
                productId: id,
                order: {
                    status: {
                        in: ['PENDING', 'PROCESSING', 'SHIPPED'],
                    },
                },
            },
        });
        if (activeOrderWithProduct) {
            // Mark inactive instead of deleting
            const updatedProduct = await db_1.prisma.product.update({
                where: { id },
                data: { isActive: false },
            });
            return res.status(200).json({
                success: true,
                message: 'Product has active (non-delivered) orders. It has been deactivated instead of deleted.',
                data: updatedProduct,
            });
        }
        // Otherwise, perform database deletion
        await db_1.prisma.product.delete({
            where: { id },
        });
        return res.status(200).json({
            success: true,
            message: 'Product deleted successfully.',
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/products/:id/upload (Admin, image upload)
router.post('/:id/upload', auth_1.requireAdmin, upload_1.upload.single('image'), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an image file in the request (key: "image").',
            });
        }
        const product = await db_1.prisma.product.findUnique({
            where: { id },
        });
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
        }
        const imageUrl = await (0, upload_1.uploadImage)(req.file);
        // Append image URL to product images
        const updatedProduct = await db_1.prisma.product.update({
            where: { id },
            data: {
                images: {
                    push: imageUrl,
                },
            },
        });
        return res.status(200).json({
            success: true,
            message: 'Image uploaded successfully.',
            url: imageUrl,
            data: updatedProduct,
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/products/:id/reviews (Auth required, one per product per user, delivered orders only)
router.post('/:id/reviews', auth_1.requireAuth, async (req, res, next) => {
    try {
        const { id: productId } = req.params;
        const userId = req.user.id;
        const validatedData = validators_1.reviewSchema.parse(req.body);
        // Check if product exists
        const product = await db_1.prisma.product.findUnique({
            where: { id: productId },
        });
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
        }
        // Check if review already exists
        const existingReview = await db_1.prisma.review.findUnique({
            where: {
                productId_userId: {
                    productId,
                    userId,
                },
            },
        });
        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: 'You have already submitted a review for this product.',
            });
        }
        // Verify that user has a DELIVERED order for this product
        const deliveredOrder = await db_1.prisma.order.findFirst({
            where: {
                userId,
                status: 'DELIVERED',
                items: {
                    some: {
                        productId,
                    },
                },
            },
        });
        if (!deliveredOrder) {
            return res.status(403).json({
                success: false,
                message: 'You can only review products that you have ordered and have been delivered.',
            });
        }
        // Create review
        const review = await db_1.prisma.review.create({
            data: {
                productId,
                userId,
                rating: validatedData.rating,
                comment: validatedData.comment,
            },
            include: {
                user: {
                    select: { id: true, name: true },
                },
            },
        });
        return res.status(201).json({
            success: true,
            message: 'Review submitted successfully.',
            data: review,
        });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/reviews/:id (Admin or review owner)
router.delete('/reviews/:id', auth_1.requireAuth, async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const role = req.user.role;
        const review = await db_1.prisma.review.findUnique({
            where: { id },
        });
        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found.',
            });
        }
        // Check authorization
        if (role !== 'ADMIN' && review.userId !== userId) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to delete this review.',
            });
        }
        await db_1.prisma.review.delete({
            where: { id },
        });
        return res.status(200).json({
            success: true,
            message: 'Review deleted successfully.',
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
