import Database from 'better-sqlite3';
import faker from 'faker';

const DB_PATH = new URL('./data.db', import.meta.url).pathname;

const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    industry TEXT NOT NULL,
    region TEXT NOT NULL,
    revenue REAL NOT NULL,
    signup_date TEXT NOT NULL
  )
`);

const countRow = db.prepare('SELECT COUNT(*) as count FROM customers').get();

if (countRow.count < 500) {
  const insert = db.prepare(`
    INSERT INTO customers (name, email, industry, region, revenue, signup_date)
    VALUES (@name, @email, @industry, @region, @revenue, @signup_date)
  `);

  const industries = ['SaaS', 'Retail', 'Finance', 'Healthcare', 'Manufacturing', 'Education'];
  const regions = ['North America', 'Europe', 'Asia-Pacific', 'Latin America', 'Middle East'];

  const seedCount = 600;
  const rows = Array.from({ length: seedCount }, () => ({
    name: faker.name.findName(),
    email: faker.internet.email(),
    industry: faker.helpers.arrayElement(industries),
    region: faker.helpers.arrayElement(regions),
    revenue: Number(faker.finance.amount(5000, 250000, 2)),
    signup_date: faker.date
      .between('2022-01-01', '2024-12-31')
      .toISOString()
      .slice(0, 10)
  }));

  const insertMany = db.transaction((items) => {
    for (const item of items) {
      insert.run(item);
    }
  });

  insertMany(rows);
}

export function getDb() {
  return db;
}
