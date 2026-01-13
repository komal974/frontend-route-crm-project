const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',       // <-- change
  password: '123456',  // <-- change
  database: 'law_crm'     // <-- run SQL to create this
});

module.exports = pool;