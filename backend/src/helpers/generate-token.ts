import crypto from 'crypto';

export function generateToken(): string {
    const token = crypto.randomBytes(256).toString('base64url');
    return token;
}