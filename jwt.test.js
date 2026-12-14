const { createToken, verifyToken } = require('./jwt');

const SECRET = 'test-secret';
const NOW = 1000000;

describe('verifyToken', () => {
  const token = createToken({ login: 'admin', iat: NOW, exp: NOW + 900 }, SECRET);

  test('returns payload for a valid token', () => {
    const payload = verifyToken(token, SECRET, NOW);
    expect(payload.login).toBe('admin');
  });

  test('returns null for a wrong secret', () => {
    const wrongSecret = 'wrong-secret';
    const payload = verifyToken(token, wrongSecret, NOW);
    expect(payload).toBeNull();
  });

  test('returns null for an expired token', () => {
    const payload = verifyToken(token, SECRET, NOW + 1200);
    expect(payload).toBeNull();
  });

  test('returns null for a malformed token', () => {
    const wrongToken = 'kse';
    const payload = verifyToken(wrongToken, SECRET, NOW);
    expect(payload).toBeNull();
  });
});