require('dotenv').config();

const { createSite } = require('./app');

const fastify = createSite();

fastify.listen({ port: 3000 }, (err) => {
  if (err) { console.error(err); process.exit(1); }
});