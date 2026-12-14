const { createToken } = require('./jwt');
const { verifyToken } = require('./jwt');

const path = require('node:path');
const Fastify = require('fastify');

function createSite() {
    const fastify = Fastify({ logger: false });

    fastify.post('/auth', async (request, reply) => {
        const { login, password } = request.body || {};
        const isLoginValid = login === process.env.ADMIN_LOGIN;
        const isPasswordValid = password === process.env.ADMIN_PASSWORD;

        if (!isLoginValid || !isPasswordValid) {
            return reply.code(401).send({error: "Incorrect login or password"});
        }

        const iat = Math.floor(Date.now() / 1000);
        const exp = iat + 900;

        const token = createToken({ login, iat, exp }, process.env.JWT_SECRET);
        return { token };
    })

    fastify.register(async (api) => {

    api.addHook('onRequest', async (request, reply) => {
        const header = request.headers.authorization || '';
        const [scheme, token] = header.split(' ');

        if ((scheme !== 'Bearer') || (!token)) {
        return reply.code(401).send({ error: 'Incorrect authorization'});
        }

        const payload = verifyToken(token, process.env.JWT_SECRET, Math.floor(Date.now() / 1000));
        if (!payload) {
        return reply.code(401).send({ error: 'Token is not verified'});
        }

        request.user = payload;
    })

    api.get('/test', async (request) => {
        return { ok: true, user: request.user };
    });

    api.get('/items', async (request, reply) => {
        const url = new URL('/api/products', process.env.API_BASE_URL);

        for (const key of ['page', 'limit']) {
        if (request.query[key] !== undefined) {
            url.searchParams.set(key, request.query[key]);
        }
        }

        try {
        const response = await fetch(url);

        if (!response.ok) {
            return reply.code(502).send({ error: 'APi answered with mistake' });
        }

        return await response.json();
        } catch {
        return reply.code(502).send({ error: 'API does not amswer' });
        }
    })
    }, { prefix: '/api' });

    fastify.register(require('@fastify/static'), {
    root: path.join(__dirname, 'public'),
    });

        return fastify;
}

module.exports = { createSite };