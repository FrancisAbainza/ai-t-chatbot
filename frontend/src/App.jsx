import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import pRetry from 'p-retry';
import { motion } from 'framer-motion';
import './App.css';

async function requestReply(input, messages) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input, messages }),
  });

  if (!response.ok) {
    const error = new Error(`Chat API request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const data = await response.json();
  return data.reply;
}

function LoadingIndicator() {
  return (
    <div className="loading-indicator" aria-label="Assistant is typing">
      {[0, 0.1, 0.2].map((delay) => (
        <motion.span
          key={delay}
          className="loading-dot"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut', delay }}
        />
      ))}
    </div>
  );
}

function Chatbot() {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! How can I help you today?' },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSend() {
    const message = input.trim();
    if (!message || isLoading) return;

    setMessages((previous) => [...previous, { sender: 'user', text: message }]);
    setInput('');
    setIsLoading(true);

    let reply;
    try {
      reply = await pRetry(
        () => requestReply(message, messages),
        {
          retries: 3,
          factor: 2,
          onFailedAttempt: (error) => {
            console.warn(`Attempt ${error.attemptNumber} failed. Retrying in ${error.delay}ms...`, error.message);
          },
          retryIf: (error) =>
            error.status === 504 ||
            error.name === 'TypeError' ||
            error.message.toLowerCase().includes('timeout'),
        },
      );
    } catch (error) {
      console.error('Unable to get a chatbot reply:', error);
      reply = 'Oops! Something went wrong. Please try again.';
    }

    setMessages((previous) => [...previous, { sender: 'bot', text: reply }]);
    setIsLoading(false);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      handleSend();
    }
  }

  return (
    <section className="chatbot">
      <div className="chat-window">
        {messages.map((message, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="message"
            style={{
              alignSelf: message.sender === 'user' ? 'flex-end' : 'flex-start',
              backgroundColor: message.sender === 'user' ? 'white' : '#1D1D1D',
              color: message.sender === 'user' ? 'black' : 'white',
            }}
          >
            <ReactMarkdown>{message.text}</ReactMarkdown>
          </motion.div>
        ))}
        {isLoading && <LoadingIndicator />}
      </div>
      <div className="input-container">
        <input
          type="text"
          value={input}
          disabled={isLoading}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          className="chat-input"
        />
        <button disabled={isLoading} onClick={handleSend} className="send-button">
          Send
        </button>
      </div>
    </section>
  );
}

function App() {
  return (
    <>
      <header className="header">
        <img src="/logo.png" alt="A robot" width="100" />
        <h1>AI-T Chatbot</h1>
      </header>
      <main className="main">
        <Chatbot />
      </main>
      <p className="footer">©2025 Abainza Barruga Buenaflor Ebero Librada Manalo. All rights reserved</p>
    </>
  );
}

export default App;
