import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai'; // Or upgrade to @google/genai
import './App.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(true);
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash'); // Updated model
  const messagesEndRef = useRef(null);
  const genAI = useRef(null);

  useEffect(() => {
    const savedKey = localStorage.getItem('geminiApiKey');
    if (savedKey) {
      setApiKey(savedKey);
      setShowKeyInput(false);
      initializeGenAI(savedKey);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initializeGenAI = (key) => {
    try {
      genAI.current = new GoogleGenerativeAI(key);
    } catch (error) {
      console.error('Initialization failed:', error);
    }
  };

  const handleKeySave = () => {
    if (apiKey.trim()) {
      localStorage.setItem('geminiApiKey', apiKey);
      setShowKeyInput(false);
      initializeGenAI(apiKey);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentInput.trim() || loading) return;

    const userMessage = { sender: 'user', text: currentInput };
    setMessages(prev => [...prev, userMessage]);
    const prompt = currentInput; 
    setCurrentInput('');
    setLoading(true);

    try {
      // FIX: Using the updated model name from state
      const model = genAI.current.getGenerativeModel({ model: selectedModel });
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const aiResponse = response.text();

      setMessages(prev => [...prev, { sender: 'ai', text: aiResponse }]);
    } catch (error) {
      console.error('Gemini API error:', error);
      let errorMsg = "Error generating response. Try switching to 'gemini-2.5-flash'.";
      
      if (error.message.includes('404')) {
        errorMsg = `The model "${selectedModel}" was not found. It may be deprecated or restricted in your region.`;
      }

      setMessages(prev => [...prev, { sender: 'ai', text: errorMsg }]);
    } finally {
      setLoading(false);
    }
  };

  if (showKeyInput) {
    return (
      <div className="chat-container">
        <header>
          <h1>Gemini AI Chat</h1>
          <p>Enter your Gemini API Key</p>
        </header>
        <div className="input-group">
          <input
            type="password"
            placeholder="paste your API key here..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="text-box"
          />
          <button onClick={handleKeySave}>Save & Start</button>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <header className="chat-header">
        <div>
          <h1>Gemini Chat</h1>
          <select 
            value={selectedModel} 
            onChange={(e) => setSelectedModel(e.target.value)}
            className="model-selector"
          >
            <option value="gemini-2.5-flash">Gemini 2.5 Flash (Recommended)</option>
            <option value="gemini-2.5-flash-lite">Gemini 2.5 Flash-Lite (Fast)</option>
            <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Preview)</option>
          </select>
        </div>
        <button className="secondary-btn" onClick={() => {
          localStorage.removeItem('geminiApiKey');
          setShowKeyInput(true);
        }}>Change Key</button>
      </header>

      <div className="messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message-wrapper ${msg.sender}`}>
            <div className="message-bubble">
               {msg.text}
            </div>
          </div>
        ))}
        {loading && <div className="loader">Gemini is thinking...</div>}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="input-group">
        <textarea
          className="text-box"
          value={currentInput}
          onChange={(e) => setCurrentInput(e.target.value)}
          placeholder="Ask something..."
          rows="2"
        />
        <button type="submit" disabled={loading || !currentInput.trim()}>
          {loading ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
}
export default App;