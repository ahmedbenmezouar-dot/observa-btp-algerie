import pg from 'pg';
import fs from 'fs';
import path from 'path';

const { Client } = pg;

// Read .env.local
const envPath = path.join(process.cwd(), '.env.local');
let databaseUrl = process.env.DATABASE_URL;

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('DATABASE_URL=')) {
      databaseUrl = trimmed.substring('DATABASE_URL='.length).replace(/^["']|["']$/g, '');
    }
  }
}

if (!databaseUrl) {
  console.error('ERROR: DATABASE_URL not found.');
  process.exit(1);
}

const client = new Client({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false }
});

async function run() {
  console.log('Connecting to Neon PostgreSQL...');
  await client.connect();
  console.log('✓ Connected successfully.');

  const schemaSql = fs.readFileSync(path.join(process.cwd(), 'neon', 'schema.sql'), 'utf8');
  const seedSql = fs.readFileSync(path.join(process.cwd(), 'neon', 'seed.sql'), 'utf8');

  console.log('1. Executing schema.sql on Neon...');
  await client.query(schemaSql);
  console.log('✓ Schema applied successfully.');

  console.log('2. Executing seed.sql on Neon...');
  await client.query(seedSql);
  console.log('✓ Seed data applied successfully.');

  console.log('3. Verifying tables in Neon:');
  const resTables = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name;
  `);
  console.table(resTables.rows);

  console.log('4. Verifying chantiers in Neon:');
  const resChantiers = await client.query('SELECT code, name, invite_code, wilaya FROM chantiers;');
  console.table(resChantiers.rows);

  console.log('5. Verifying organisations in Neon:');
  const resOrgs = await client.query('SELECT nom, plan_abonnement, statut FROM organisations;');
  console.table(resOrgs.rows);

  await client.end();
  console.log('========================================================');
  console.log('✓ NEON SERVERLESS POSTGRESQL PROVED END-TO-END WITH DATA!');
  console.log('========================================================');
}

run().catch(err => {
  console.error('Error during Neon execution:', err);
  process.exit(1);
});
