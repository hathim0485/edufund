"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = auth;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function auth(requiredRole) {
    return (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Missing authorization header' });
        }
        const token = authHeader.slice(7);
        try {
            const secret = process.env.JWT_SECRET;
            if (!secret) {
                return res.status(500).json({ message: 'JWT secret not configured' });
            }
            const payload = jsonwebtoken_1.default.verify(token, secret);
            if (requiredRole && payload.role !== requiredRole) {
                return res.status(403).json({ message: 'Forbidden' });
            }
            req.user = payload;
            next();
        }
        catch {
            return res.status(401).json({ message: 'Invalid token' });
        }
    };
}
