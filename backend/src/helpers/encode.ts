import crypto from 'crypto';

export function encode(str: string): string {
    let hash = str;
    for (let i = 0; i < 10; i++) {
        hash = crypto.createHash('sha256').update(hash).digest('base64url');
    }
    return hash;
}

export function encodeToNumber(str: string): number {
    const hash = crypto.createHash('sha256').update(str).digest();
    let num = 0n;
    for (let i = 0; i < 6; i++) {
        num = (num << 8n) + BigInt(hash[i]);
    }
    return Number(num);
}