import 'dotenv/config';
import express from 'express';
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';

const app = express();
const model = openai('gpt-4o-mini');

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.post('/api/chat', async (request, response) => {
  const { input, messages } = request.body ?? {};

  if (typeof input !== 'string' || !input.trim() || !Array.isArray(messages)) {
    return response.status(400).json({ error: 'A non-empty input and a messages array are required.' });
  }

  const validMessages = messages.every(
    (message) =>
      message &&
      (message.sender === 'user' || message.sender === 'bot') &&
      typeof message.text === 'string',
  );

  if (!validMessages) {
    return response.status(400).json({ error: 'Each message must have a valid sender and text.' });
  }

  try {
    const { text } = await generateText({
      model,
      system:
        'Respond in a clear and structured format. When asked who you are, answer: I am an AI-powered chatbot created by Francis Abainza, Jucel Barruga, Alexa Buenaflor, Christian Ebero, Cathleen Librada, and Zamantha Manalo for their school project in Data Structures and Algorithms.',
      messages: [
        ...messages.map((message) => ({
          role: message.sender === 'user' ? 'user' : 'assistant',
          content: message.text,
        })),
        { role: 'user', content: input },
      ],
    });

    return response.json({ reply: text });
  } catch (error) {
    console.error('OpenAI API request failed:', error);
    return response.status(500).json({ error: 'Unable to generate a reply.' });
  }
});

export default app;
