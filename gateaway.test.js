const { createSite } = require('./app');
const { createToken } = require('./jwt');

process.env.JWT_SECRET = 'test-secret';
process.env.API_BASE_URL = 'https://example.com';

function makeToken() {
    const now = Math.floor(Date.now() / 1000);
    return createToken({ login: 'admin', iat: now, exp: now + 900 }, process.env.JWT_SECRET);
}

afterEach(() => {
    jest.restoreAllMocks();
});

test('returns data from external API with valid token', async () => {
    const fakeData = {data: [{id: 1}], pagination: {page: 1}};
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => fakeData,
    });

    const app = createSite();
    const res = await app.inject({
        method: 'GET',
        url: '/api/items?page=1&limit=10',
        headers: {authorization: 'Bearer ' + makeToken()},
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual(fakeData);
    expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('returns 401 without token and does not call fetch', async () => {
    const fetchMock = jest.spyOn(global, 'fetch');

    const app = createSite();
    const res = await app.inject({
        method: 'GET',
        url: '/api/items?page=1&limit=10',
    });

    expect(res.statusCode).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
});

test('returns 502 when external API fails', async () => {
  jest.spyOn(global, 'fetch').mockRejectedValue(new Error('network down'));

    const app = createSite();
    const res = await app.inject({
        method: 'GET',
        url: '/api/items?page=1&limit=10',
        headers: {authorization: 'Bearer ' + makeToken()},
    });

    expect(res.statusCode).toBe(502);
});