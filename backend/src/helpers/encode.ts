import crypto from 'crypto';

export function encode(str: string): string {
    let hash = str;
    for(let i = 0; i < 10; i++) {
        hash = crypto.createHash('sha256').update(hash).digest('base64url');
    }
    return hash;
}