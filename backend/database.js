const Pool = require('pg').Pool;

const pool = new Pool({
  user: 'postgres',
  password: process.env.PGPASSWORD,
  database: 'hw4_db',
  host: 'localhost',
  port: 5432
});

const execute = async (query) => {
  try {
    await pool.connect();
    await pool.query(query);
    return true;
  } catch (error) {
    console.error(error.stack);
    return false;
  }
};

const createTablesQuery = `
  CREATE TABLE IF NOT EXISTS "users" (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "posts" (
    id SERIAL PRIMARY KEY,
    body TEXT NOT NULL,
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`;

execute(createTablesQuery).then(result => {
  if (result) {
    console.log('Tables "users" et "posts" vérifiées/créées avec succès.');
  }
});

module.exports = pool;