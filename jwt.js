const crypto = require('node:crypto');

function createToken(payload, secret) {
    const header = { alg: 'HS256', typ: 'JWT' };
    const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');

    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');

    const signature = crypto
    .createHmac('sha256', secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url');

    return `${encodedHeader}.${encodedPayload}.${signature}`;
}

function verifyToken(token, secret, nowInSeconds) {
    if (!token) return null;

    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;

    const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url');

    if (signature !== expectedSignature) {
        return null;
    }

    let payload;
    try {
        payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf-8'));
    } catch {
        return null;
    }
    
    if (typeof payload.exp !== 'number') {
        return null;
    }

    if (payload.exp <= nowInSeconds) {
        return null;
    }

    return payload;
}

module.exports = { createToken, verifyToken };