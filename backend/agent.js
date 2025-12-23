import {
  getMetadata,
  queryDatabase,
  generateChartData,
  createSupportTicket,
  logEvent
} from './tools.js';

function normalize(text) {
  return text.toLowerCase();
}

export async function handleChat({ question, requester }) {
  logEvent({ level: 'info', event: 'handleChat', question });

  const normalized = normalize(question);
  const metadata = getMetadata();
  const insights = [];
  let chart = null;
  let sample = null;
  let ticket = null;

  if (normalized.includes('average') || normalized.includes('avg')) {
    const avgRevenue = queryDatabase('avgRevenue');
    insights.push({
      title: 'Average Revenue',
      value: `$${avgRevenue.avgRevenue.toFixed(2)}`
    });
  }

  if (normalized.includes('region')) {
    const byRegion = queryDatabase('revenueByRegion');
    const series = byRegion.map((row) => ({
      label: row.region,
      value: Number(row.avgRevenue.toFixed(2))
    }));
    chart = {
      title: 'Average Revenue by Region',
      data: generateChartData(series)
    };
  }

  if (normalized.includes('industry') || normalized.includes('industries')) {
    const topIndustries = queryDatabase('topIndustries');
    insights.push({
      title: 'Top Industries by Customer Count',
      table: topIndustries
    });
  }

  if (normalized.includes('signup') || normalized.includes('trend') || normalized.includes('month')) {
    const signups = queryDatabase('signupsByMonth');
    chart = {
      title: 'Monthly Signups',
      data: generateChartData(signups.map((row) => ({
        label: row.month,
        value: row.signups
      })))
    };
  }

  if (normalized.includes('sample')) {
    sample = queryDatabase('sampleCustomers');
  }

  if (normalized.includes('ticket')) {
    ticket = await createSupportTicket({
      requester: requester || 'anonymous',
      issue: question,
      context: {
        metadata
      }
    });
  }

  if (insights.length === 0 && !chart && !sample) {
    insights.push({
      title: 'Customer Volume',
      value: `${metadata.totalCustomers} total customers in the dataset.`
    });
  }

  return {
    summary: `Analyzed ${metadata.totalCustomers} customers across ${metadata.industries.length} industries and ${metadata.regions.length} regions.`,
    insights,
    chart,
    sample,
    ticket,
    nextSteps: 'Ask for averages, regional breakdowns, industry leaders, signup trends, or request a support ticket.'
  };
}
