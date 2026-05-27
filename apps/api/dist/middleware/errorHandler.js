"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const errorHandler = (err, req, res, next) => {
    console.error('[Error Handler]:', err);
    if (err instanceof zod_1.ZodError) {
        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors: err.errors.map((e) => ({
                path: e.path.join('.'),
                message: e.message,
            })),
        });
    }
    // Handle Prisma unique constraint violation or record not found
    if (err.code === 'P2002') {
        return res.status(409).json({
            success: false,
            message: `A record with this ${err.meta?.target || 'field'} already exists.`,
        });
    }
    if (err.code === 'P2025') {
        return res.status(404).json({
            success: false,
            message: err.meta?.cause || 'Record not found.',
        });
    }
    const status = err.status || err.statusCode || 500;
    const message = err.message || 'An unexpected error occurred on the server.';
    return res.status(status).json({
        success: false,
        message,
        errors: err.errors || null,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
};
exports.errorHandler = errorHandler;
