import { neon } from '@neondatabase/serverless';

/**
 * Client Neon Serverless PostgreSQL pour OBSERVA BTP Algérie
 * https://neon.tech
 */

const databaseUrl = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || '';

export const isNeonConfigured = (): boolean => {
  return (
    typeof databaseUrl === 'string' &&
    databaseUrl.length > 10 &&
    (databaseUrl.startsWith('postgres://') || databaseUrl.startsWith('postgresql://'))
  );
};

// Client SQL Neon par requête HTTP/Serverless rapide
export const sql = isNeonConfigured()
  ? neon(databaseUrl)
  : (async () => []) as any;
