import React, { useState, useEffect } from 'react';
import './Options.css';

interface Props {
  title: string;
}

const Options: React.FC<Props> = ({ title }: Props) => {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Load saved API key
    chrome.storage.sync.get(['openaiApiKey'], (result) => {
      if (result.openaiApiKey) {
        setApiKey(result.openaiApiKey);
      }
    });
  }, []);

  const handleSave = () => {
    chrome.storage.sync.set({ openaiApiKey: apiKey }, () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    });
  };

  return (
    <div className="options-container">
      <div className="options-header">
        <h1>{title}</h1>
      </div>

      <div className="options-content">
        <div className="api-key-section">
          <h2>OpenAI API Key</h2>
          <p className="help-text">
            Enter your OpenAI API key to enable page summarization.
            You can get an API key from{' '}
            <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer">
              OpenAI Platform
            </a>.
          </p>

          <div className="input-group">
            <label htmlFor="apiKey">API Key:</label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="api-key-input"
            />
          </div>

          <button
            className="save-btn"
            onClick={handleSave}
            disabled={!apiKey.trim()}
          >
            {saved ? '✓ Saved!' : 'Save API Key'}
          </button>

          {saved && (
            <div className="success-message">
              API key saved successfully!
            </div>
          )}

          <div className="warning-box">
            <strong>⚠️ Security Note:</strong>
            <p>Your API key is stored locally in your browser.
              Make sure to keep it secure and never share it.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Options;
