import React, { useState, useEffect } from 'react';
import './Popup.css';

// Function to format summary with rich text
const formatSummary = (text) => {
  if (!text) return '';

  let formatted = text;

  // Replace **bold** with HTML bold
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // Replace __underline__ with HTML underline
  formatted = formatted.replace(/__(.*?)__/g, '<u>$1</u>');

  // Replace ### Headers with HTML headers
  formatted = formatted.replace(/### (.*?)$/gm, '<h3 class="summary-header">$1</h3>');
  formatted = formatted.replace(/## (.*?)$/gm, '<h2 class="summary-header">$1</h2>');

  // Replace bullet points
  formatted = formatted.replace(/^• (.*?)$/gm, '<li class="summary-bullet">$1</li>');
  formatted = formatted.replace(/^- (.*?)$/gm, '<li class="summary-bullet">$1</li>');

  // Wrap multiple lines in paragraphs
  const lines = formatted.split('\n');
  const formattedLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Skip if it's already a list item or header
    if (line.startsWith('<li') || line.startsWith('<h')) {
      formattedLines.push(line);
    } else {
      // Check if next line is a bullet point to start a list
      if (i < lines.length - 1 && /^[-•]/.test(lines[i + 1])) {
        formattedLines.push('<ul class="summary-list">');
        while (i < lines.length - 1 && /^[-•]/.test(lines[i + 1])) {
          formattedLines.push('<li class="summary-bullet">' + lines[i + 1].substring(1).trim() + '</li>');
          i++;
        }
        formattedLines.push('</ul>');
      } else {
        // Wrap in paragraph if it's substantial text
        if (line.length > 20) {
          formattedLines.push('<p class="summary-paragraph">' + line + '</p>');
        } else {
          formattedLines.push('<p class="summary-paragraph-small">' + line + '</p>');
        }
      }
    }
  }

  return formattedLines.join('\n');
};

const Popup = () => {
  const [summarizing, setSummarizing] = useState(false);
  const [pageData, setPageData] = useState({
    title: '',
    summary: '',
    topicsWithLinks: []
  });
  const [pageUrl, setPageUrl] = useState('');
  const [error, setError] = useState('');
  const [showApiKeyPrompt, setShowApiKeyPrompt] = useState(false);
  const [apiKey, setApiKey] = useState('');

  useEffect(() => {
    // Check for API key
    chrome.storage.sync.get(['openaiApiKey'], (result) => {
      if (!result.openaiApiKey) {
        setShowApiKeyPrompt(true);
      } else {
        setApiKey(result.openaiApiKey);
      }
    });

    // Get current tab URL when popup opens
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        setPageUrl(tabs[0].url);
        // Try to get page title from current tab
        setPageData(prev => ({ ...prev, title: tabs[0].title || 'Page Summary' }));
      }
    });

    // Auto-generate summary when component mounts
    const timer = setTimeout(() => {
      if (!showApiKeyPrompt) {
        handleSummarize();
      }
    }, 1000);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showApiKeyPrompt]);

  const handleSaveApiKey = () => {
    chrome.storage.sync.set({ openaiApiKey: apiKey }, () => {
      setShowApiKeyPrompt(false);
    });
  };

  const handleOpenOptions = () => {
    chrome.runtime.openOptionsPage();
  };

  const handleSummarize = async () => {
    try {
      setSummarizing(true);
      setError('');

      // Get page content via background script message
      const pageData = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage(
          { action: 'extractPageContent' },
          (response) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
            } else {
              resolve(response);
            }
          }
        );
      });

      // Check for errors from background script
      if (pageData.error) {
        setError(pageData.error);
        setSummarizing(false);
        return;
      }

      const pageContent = pageData.text;

      if (!pageContent || pageContent.trim().length === 0) {
        setError('Unable to extract content from this page. Try a different page.');
        setSummarizing(false);
        return;
      }

      // Update page title if available
      if (pageData.title) {
        setPageData(prev => ({ ...prev, title: pageData.title }));
      }

      // Get OpenAI API key from storage
      const result = await chrome.storage.sync.get(['openaiApiKey']);
      const apiKey = result.openaiApiKey;

      if (!apiKey) {
        setError('Please set your OpenAI API key in the options page.');
        setSummarizing(false);
        return;
      }

      // Call OpenAI API to get summary, links, and topics
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful assistant that analyzes web page content. You MUST respond with valid JSON only. The JSON should contain: summary (string with comprehensive 3-4 paragraph summary of the entire page content including first-level links mentioned), and topicsWithLinks (array of objects with "topic" and "url" properties - combining topics with their related links from the page). Provide concise, actionable summaries.'
            },
            {
              role: 'user',
              content: `Analyze this ENTIRE web page content and return ONLY a JSON object with this exact structure:
{
  "summary": "Well-structured summary with bullet points (use • for bullets), bold text (use **text**), underlines (use __text__), and headers (use ### for section headers). Format like this:\n\n### Main Topic\n• Key point 1 with **bold emphasis**\n• Key point 2 with __underlined terms__\n• **Important section**: Details here\n\n### Another Section\n• More content here",
  "topicsWithLinks": [{"topic": "Topic name", "url": "https://example.com"}]
}

Analyze the complete page content, extract all major topics, and for each topic provide a relevant URL from the page. Format the summary to be clean, organized with sections, bullet points, bold text for emphasis, and underlines for key terms.\n\nPage content:\n\n${pageContent.substring(0, 12000)}`
            }
          ],
          max_tokens: 2500,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        setError(`API Error: ${errorData.error?.message || 'Failed to generate summary'}`);
        setSummarizing(false);
        return;
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      let parsedData;

      try {
        // Try to parse as JSON first
        parsedData = JSON.parse(content);
      } catch (parseErr) {
        // If not JSON, check if it looks like JSON (has { or [ at the start)
        if (content.trim().startsWith('{') || content.trim().startsWith('[')) {
          // Try to extract JSON from the text
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            try {
              parsedData = JSON.parse(jsonMatch[0]);
            } catch (e) {
              // If still fails, treat as plain summary
              parsedData = { summary: content, topicsWithLinks: [] };
            }
          } else {
            parsedData = { summary: content, topicsWithLinks: [] };
          }
        } else {
          // Not JSON at all, treat as plain summary
          parsedData = { summary: content, topicsWithLinks: [] };
        }
      }

      // Safely extract data
      const summary = parsedData.summary || parsedData.text || content || 'No summary available.';
      const topicsWithLinks = Array.isArray(parsedData.topicsWithLinks) ? parsedData.topicsWithLinks : [];

      // Get current tab title from page data
      const currentTitle = pageData.title || 'Page Summary';

      setPageData({
        title: currentTitle,
        summary: summary,
        topicsWithLinks: topicsWithLinks
      });
    } catch (err) {
      setError(`Error: ${err.message}`);
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <div className="glass-drawer">
      <div className="drawer-content">
        {showApiKeyPrompt && (
          <div className="api-key-prompt-overlay">
            <div className="api-key-prompt">
              <h2>OpenAI API Key Required</h2>
              <p>Enter your OpenAI API key to enable page summarization.</p>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="api-key-input"
              />
              <div className="api-key-actions">
                <button onClick={handleSaveApiKey} className="save-api-btn">
                  Save API Key
                </button>
                <button onClick={handleOpenOptions} className="options-link-btn">
                  Open Options Page
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="drawer-header">
          <div className="header-content">
            <h1 className="page-title">{pageData.title || 'TITLE OF SITE'}</h1>
            <button className="close-overlay-btn" onClick={() => window.parent.postMessage({ action: 'closeOverlay' }, '*')}>
              ×
            </button>
          </div>
        </div>

        <div className="main-content">
          <div className="summary-section">
            <h3 className="section-title">SUMMARY</h3>
            <div className="summary-content">
              {summarizing && (
                <div className="loading-indicator">
                  <div className="spinner"></div>
                  <p>Analyzing page content...</p>
                </div>
              )}

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {pageData.summary && (
                <div className="summary-text" dangerouslySetInnerHTML={{ __html: formatSummary(pageData.summary) }} />
              )}

              {!pageData.summary && !summarizing && !error && (
                <div className="empty-state">
                  <p>Analyzing page content...</p>
                </div>
              )}
            </div>
          </div>

          <div className="bottom-section">
            <h3 className="section-title">KEY TOPICS</h3>
            <div className="topics-grid">
              {pageData.topicsWithLinks.length > 0 ? (
                pageData.topicsWithLinks.map((item, index) => (
                  <a
                    key={index}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="topic-link-card"
                  >
                    <div className="topic-link-content">
                      <span className="topic-link-icon">🔗</span>
                      <span className="topic-link-text">{item.topic}</span>
                    </div>
                  </a>
                ))
              ) : (
                <p className="empty-text">No topics available</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Popup;
