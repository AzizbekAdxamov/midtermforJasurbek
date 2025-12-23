import { getDb } from './db.js';

const db = getDb();

export function logEvent(event) {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    ...event
  }));
}

export function getMetadata() {
  logEvent({ level: 'info', event: 'getMetadata' });
  const totalCustomers = db.prepare('SELECT COUNT(*) as count FROM customers').get().count;
  const industries = db.prepare('SELECT industry, COUNT(*) as count FROM customers GROUP BY industry').all();
  const regions = db.prepare('SELECT region, COUNT(*) as count FROM customers GROUP BY region').all();

  return {
    totalCustomers,
    industries,
    regions
  };
}

export function queryDatabase(queryType) {
  logEvent({ level: 'info', event: 'queryDatabase', queryType });

  switch (queryType) {
    case 'avgRevenue': {
      const row = db.prepare('SELECT AVG(revenue) as avgRevenue FROM customers').get();
      return { avgRevenue: row.avgRevenue };
    }
    case 'revenueByRegion': {
      return db
        .prepare('SELECT region, AVG(revenue) as avgRevenue FROM customers GROUP BY region ORDER BY avgRevenue DESC')
        .all();
    }
    case 'topIndustries': {
      return db
        .prepare('SELECT industry, COUNT(*) as customers FROM customers GROUP BY industry ORDER BY customers DESC LIMIT 5')
        .all();
    }
    case 'signupsByMonth': {
      return db
        .prepare(`
          SELECT substr(signup_date, 1, 7) as month, COUNT(*) as signups
          FROM customers
          GROUP BY month
          ORDER BY month
        `)
        .all();
    }
    case 'sampleCustomers': {
      return db
        .prepare('SELECT name, email, industry, region, revenue, signup_date FROM customers LIMIT 5')
        .all();
    }
    default:
      throw new Error(`Unsupported query type: ${queryType}`);
  }
}

export function generateChartData(series) {
  logEvent({ level: 'info', event: 'generateChartData' });
  return {
    labels: series.map((item) => item.label),
    values: series.map((item) => item.value)
  };
}

export async function createSupportTicket({ requester, issue, context }) {
  logEvent({ level: 'info', event: 'createSupportTicket', requester });
  const ticket = {
    id: `TICKET-${Date.now()}`,
    requester,
    issue,
    context,
    createdAt: new Date().toISOString()
  };

  const fs = await import('node:fs/promises');
  const path = new URL('./support-tickets.json', import.meta.url).pathname;
  let existing = [];

  try {
    const raw = await fs.readFile(path, 'utf8');
    existing = JSON.parse(raw);
  } catch (error) {
    existing = [];
  }

  existing.push(ticket);
  await fs.writeFile(path, JSON.stringify(existing, null, 2));

  return ticket;
}
