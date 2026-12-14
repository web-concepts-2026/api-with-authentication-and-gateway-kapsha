require('dotenv').config();
const path = require('node:path');
const fastify = require('fastify')({ logger: false });

fastify.register(require('@fastify/static'), {
  root: path.join(__dirname, 'public'),
});

fastify.listen({ port: 3000 }, (err) => {
  if (err) { console.error(err); process.exit(1); }
});