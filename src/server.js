import createSocketServer from './config/socket.js';
import app from './app.js';
import fastifyInstance from './core/fastify.instance.js';

const fastify = fastifyInstance.server;

await app(fastify);

process.on('uncaughtException', (error) => {
    fastify.log.error(error, 'uncaughtException - continuing, not exiting');
});

process.on('unhandledRejection', (reason) => {
    fastify.log.error(reason, 'unhandledRejection - continuing, not exiting');
});

const startServer = async () => {
    try {
        await fastify.listen({ port: process.env.WS_PORT, host: '0.0.0.0' });
        fastify.log.info(`Server started on port ${fastify.server.address().port}`);
        createSocketServer(fastify);
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

void startServer();
