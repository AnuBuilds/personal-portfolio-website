require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: false
});

const createTables = `
  CREATE TABLE IF NOT EXISTS projects (
    id          SERIAL PRIMARY KEY,
    title       VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category    VARCHAR(50) DEFAULT 'fullstack',
    tags        TEXT[],
    icon        VARCHAR(10),
    github_url  TEXT,
    live_url    TEXT,
    featured    BOOLEAN DEFAULT false,
    created_at  TIMESTAMP DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS messages (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL,
    message    TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
  );
`;

const seedProjects = `
  INSERT INTO projects (title, description, category, tags, icon, github_url, featured)
  VALUES
    ('Portfolio Website', 'My personal portfolio built with Node.js and PostgreSQL.', 'fullstack', ARRAY['HTML', 'CSS', 'Node.js', 'PostgreSQL'], '🚀', 'https://github.com', true),
    ('Weather App', 'Shows real-time weather using OpenWeather API.', 'frontend', ARRAY['HTML', 'CSS', 'JavaScript'], '🌤️', 'https://github.com', false)
  ON CONFLICT DO NOTHING;
`;

async function init() {
  const client = await pool.connect();
  try {
    console.log('Creating tables...');
    await client.query(createTables);
    console.log('Tables created!');

    console.log('Seeding projects...');
    await client.query(seedProjects);
    console.log('Projects seeded!');

    console.log('Database ready!');
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    client.release();
    pool.end();
  }
}

init();