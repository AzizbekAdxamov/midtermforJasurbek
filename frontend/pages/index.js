import { useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';

export default function Home() {
  const [question, setQuestion] = useState('What is the average revenue by region?');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, requester: 'demo-user' })
      });

      if (!res.ok) {
        throw new Error('Unable to fetch insights.');
      }

      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="card">
        <h1>Data Insights Console</h1>
        <p>Ask questions about customer performance and get business-ready insights.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask about revenue, regions, industries, or trends"
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Analyzing...' : 'Get insights'}
          </button>
        </form>
      </header>

      {error && (
        <section className="card">
          <strong>Something went wrong:</strong> {error}
        </section>
      )}

      {response && (
        <>
          <section className="card">
            <h2>Executive Summary</h2>
            <p>{response.summary}</p>
            <p className="footer-note">{response.nextSteps}</p>
          </section>

          <section className="card">
            <h2>Insights</h2>
            <div className="grid">
              {response.insights.map((insight, index) => (
                <div key={index}>
                  <h3>{insight.title}</h3>
                  {insight.value && <p className="badge">{insight.value}</p>}
                  {insight.table && (
                    <table className="table">
                      <thead>
                        <tr>
                          {Object.keys(insight.table[0] || {}).map((header) => (
                            <th key={header}>{header}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {insight.table.map((row, rowIndex) => (
                          <tr key={rowIndex}>
                            {Object.values(row).map((cell, cellIndex) => (
                              <td key={cellIndex}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              ))}
            </div>
          </section>

          {response.chart && (
            <section className="card">
              <h2>{response.chart.title}</h2>
              <div className="chart">
                {response.chart.data.values.map((value, index) => (
                  <div
                    key={response.chart.data.labels[index]}
                    className="chart-bar"
                    style={{ height: `${Math.min(value / 3000, 1) * 100}%` }}
                  >
                    <span>{response.chart.data.labels[index]}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {response.sample && (
            <section className="card">
              <h2>Sample Customers</h2>
              <table className="table">
                <thead>
                  <tr>
                    {Object.keys(response.sample[0] || {}).map((header) => (
                      <th key={header}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {response.sample.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {Object.values(row).map((cell, cellIndex) => (
                        <td key={cellIndex}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {response.ticket && (
            <section className="card">
              <h2>Support Ticket Created</h2>
              <p>Reference ID: {response.ticket.id}</p>
              <p className="footer-note">Our team will follow up shortly.</p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
