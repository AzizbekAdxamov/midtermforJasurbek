import express from 'express';
import cors from 'cors';
import { getMetadata, queryDatabase, logEvent } from './tools.js';
import { handleChat } from './agent.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/metadata', (req, res) => {
  try {
    const metadata = getMetadata();
    res.json(metadata);
  } catch (error) {
    logEvent({ level: 'error', event: 'metadata_error', message: error.message });
    res.status(500).json({ error: 'Failed to load metadata.' });
  }
});

app.get('/api/query', (req, res) => {
  const { type } = req.query;
  try {
    const result = queryDatabase(type);
    res.json(result);
  } catch (error) {
    logEvent({ level: 'error', event: 'query_error', message: error.message });
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/chat', async (req, res) => {
  const { question, requester } = req.body || {};
  if (!question) {
    res.status(400).json({ error: 'Question is required.' });
    return;
  }

  try {
    const response = await handleChat({ question, requester });
    res.json(response);
  } catch (error) {
    logEvent({ level: 'error', event: 'chat_error', message: error.message });
    res.status(500).json({ error: 'Unable to process question.' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  logEvent({ level: 'info', event: 'server_started', port: PORT });
});
