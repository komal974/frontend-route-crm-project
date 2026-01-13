
require('dotenv').config();   // load env first

const { Pool } = require('pg');   // ✅ Pool defined here

const pool = new Pool({
  user: 'postgres',
  password: '123456',
  database: 'law_crm',
  host: 'localhost',
  port: 5432,
});
pool.connect()
  .then(() => console.log('✅ PostgreSQL connected'))
  .catch(err => console.error('❌ PostgreSQL connection error:', err));

module.exports = pool;
