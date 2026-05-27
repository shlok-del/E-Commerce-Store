import { Request, Response, NextFunction } from 'express';
import { Role } from '@store/types';
export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: Role;
    };
}
export declare const generateAccessToken: (user: {
    id: string;
    email: string;
    role: Role;
}) => string;
export declare const generateRefreshToken: (user: {
    id: string;
    email: string;
    role: Role;
}) => string;
export declare const verifyAccessToken: (token: string) => {
    id: string;
    email: string;
    role: Role;
};
export declare const verifyRefreshToken: (token: string) => {
    id: string;
    email: string;
    role: Role;
};
export declare const requireAuth: (req: AuthRequest, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
export declare const requireAdmin: (req: AuthRequest, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
