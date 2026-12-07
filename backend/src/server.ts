import { app } from './app.js';
import { environment } from './config/env.js';
import { prisma } from './config/prisma.js';

const server = app.listen(environment.PORT, () => {
  console.info(`Jiji Foods API listening on port ${environment.PORT}`);
});

function shutdown(signal: NodeJS.Signals) {
  console.info(`Received ${signal}; shutting down API`);
  server.close((error) => {
    if (error) {
      console.error('HTTP server shutdown failed', error);
      process.exitCode = 1;
    }

    void prisma.$disconnect().catch((disconnectError: unknown) => {
      console.error('Database client shutdown failed', disconnectError);
      process.exitCode = 1;
    });
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
