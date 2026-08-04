import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'stdout', level: 'error' },
    { emit: 'stdout', level: 'info' },
    { emit: 'stdout', level: 'warn' },
  ],
});

prisma.$on('query', (e) => {
  logger.debug(`Prisma Query: ${e.query} | Params: ${e.params} | Duration: ${e.duration}ms`);
});

// Test DB Connection
prisma.$connect()
  .then(() => {
    logger.info('Database connected successfully via Prisma.');
    process.env.DB_OFFLINE = 'false';
  })
  .catch((err) => {
    logger.warn('Failed to reach PostgreSQL database server. Switching global state to offline database fallback.');
    process.env.DB_OFFLINE = 'true';
  });

export default prisma;
export { prisma };
