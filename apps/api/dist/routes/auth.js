"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcrypt_1 = __importDefault(require("bcrypt"));
const db_1 = require("../lib/db");
const validators_1 = require("@store/validators");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const COOKIE_NAME = 'refreshToken';
const setRefreshTokenCookie = (res, token) => {
    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
};
// TEMP ROUTE TO FIX ADMIN PASSWORD
router.get('/fix-admin', async (req, res) => {
    try {
        const passwordHash = await bcrypt_1.default.hash('Admin123!', 12);
        await db_1.prisma.user.update({
            where: { email: 'admin@store.com' },
            data: { passwordHash }
        });
        res.send('Success! The admin password has been securely hashed. You can now log in as admin@store.com with password Admin123!');
    }
    catch (err) {
        res.status(500).send('Error fixing admin: ' + err.message);
    }
});
// POST /api/auth/register
router.post('/register', async (req, res, next) => {
    try {
        const validatedData = validators_1.registerSchema.parse(req.body);
        // Check if user already exists
        const existingUser = await db_1.prisma.user.findUnique({
            where: { email: validatedData.email },
        });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'A user with this email address already exists.',
            });
        }
        // Hash password (12 rounds)
        const passwordHash = await bcrypt_1.default.hash(validatedData.password, 12);
        // Create user and cart atomically in a transaction
        const user = await db_1.prisma.$transaction(async (tx) => {
            const createdUser = await tx.user.create({
                data: {
                    name: validatedData.name,
                    email: validatedData.email,
                    passwordHash,
                    role: 'CUSTOMER', // Default role
                },
            });
            // Create cart
            await tx.cart.create({
                data: {
                    userId: createdUser.id,
                },
            });
            return createdUser;
        });
        // Generate tokens
        const accessToken = (0, auth_1.generateAccessToken)(user);
        const refreshToken = (0, auth_1.generateRefreshToken)(user);
        setRefreshTokenCookie(res, refreshToken);
        return res.status(214).json({
            success: true,
            message: 'Registration successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            accessToken,
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/auth/login
router.post('/login', async (req, res, next) => {
    try {
        const validatedData = validators_1.loginSchema.parse(req.body);
        const user = await db_1.prisma.user.findUnique({
            where: { email: validatedData.email },
        });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
        }
        const isPasswordValid = await bcrypt_1.default.compare(validatedData.password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
        }
        // Generate tokens
        const accessToken = (0, auth_1.generateAccessToken)(user);
        const refreshToken = (0, auth_1.generateRefreshToken)(user);
        setRefreshTokenCookie(res, refreshToken);
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            accessToken,
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/auth/refresh
router.post('/refresh', async (req, res, next) => {
    try {
        const refreshToken = req.cookies[COOKIE_NAME];
        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: 'Refresh token not found in cookies.',
            });
        }
        // Verify token
        const decoded = (0, auth_1.verifyRefreshToken)(refreshToken);
        // Check if user still exists
        const user = await db_1.prisma.user.findUnique({
            where: { id: decoded.id },
        });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User associated with token no longer exists.',
            });
        }
        // Generate new tokens
        const newAccessToken = (0, auth_1.generateAccessToken)(user);
        const newRefreshToken = (0, auth_1.generateRefreshToken)(user);
        setRefreshTokenCookie(res, newRefreshToken);
        return res.status(200).json({
            success: true,
            accessToken: newAccessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    }
    catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired refresh token.',
        });
    }
});
// POST /api/auth/logout
router.post('/logout', (req, res) => {
    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });
    return res.status(200).json({
        success: true,
        message: 'Logged out successfully.',
    });
});
exports.default = router;
