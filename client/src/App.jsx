import React, { useState, useEffect } from 'react';
import DocumentUploader from './components/DocumentUploader';
import ResultTabs from './components/ResultTabs';
import VerificationPanel from './components/VerificationPanel';
import HistoryPanel from './components/HistoryPanel';
import './App.css';

const API_BASE_URL = window.location.origin.includes('localhost') 
  ? 'http://localhost:5000' 
  : window.location.origin;

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('translator_api_key') || '');
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('translator_history')) || [];
    } catch {
      return [];
    }
  });
  const [activeHistoryIndex, setActiveHistoryIndex] = useState(null);

  // Sync API Key to LocalStorage
  const handleApiKeyChange = (e) => {
    const value = e.target.value;
    setApiKey(value);
    localStorage.setItem('translator_api_key', value);
  };

  // Sync History to LocalStorage
  useEffect(() => {
    localStorage.setItem('translator_history', JSON.stringify(history));
  }, [history]);

  const handleFileSelected = (file) => {
    setSelectedFile(file);
    setError(null);
    setResult(null);
    setActiveHistoryIndex(null);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setError(null);
    setResult(null);
    setActiveHistoryIndex(null);
  };

  const handleProcessDocument = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('document', selectedFile);

    try {
      const response = await fetch(`${API_BASE_URL}/api/translate`, {
        method: 'POST',
        body: formData,
        headers: {
          'x-api-key': apiKey
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process document');
      }

      setResult(data);

      // Add to history
      const newHistoryItem = {
        id: Date.now(),
        fileName: selectedFile.name,
        documentType: data.documentType,
        timestamp: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        result: data,
        // Since we can't save file object to localStorage, we'll store preview characteristics
        fileType: selectedFile.type,
      };

      setHistory(prev => [newHistoryItem, ...prev]);
      setActiveHistoryIndex(0);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (index) => {
    setActiveHistoryIndex(index);
    const item = history[index];
    setResult(item.result);
    setError(null);
    
    // Create a mock file or just clear the selected file since we display the result
    setSelectedFile({
      name: item.fileName,
      type: item.fileType,
      isMock: true
    });
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear all history?")) {
      setHistory([]);
      setActiveHistoryIndex(null);
      handleRemoveFile();
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="brand">
          <span className="brand-icon">📜</span>
          <div style={{ textAlign: 'left' }}>
            <h1 className="brand-title" style={{ margin: 0, fontSize: '1.5rem', letterSpacing: '-0.02em' }}>Dead Document Translator</h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>AI-Powered Handwritten Regional Indian Document OCR & Validator</p>
          </div>
        </div>
        <div className="header-meta">
          <div className="status-badge">
            <span className="status-dot"></span>
            <span>Gemini 2.5 Flash Online</span>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="main-content">
        {/* Sidebar */}
        <aside className="sidebar">
          {/* API Key Configuration */}
          <div className="api-key-box">
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Configure API Key</h3>
            <p>Enter your Gemini API Key. It remains stored in your browser local storage.</p>
            <div className="api-key-input-wrapper">
              <input 
                type="password" 
                placeholder="AIzaSy..." 
                value={apiKey}
                onChange={handleApiKeyChange}
              />
            </div>
            <p style={{ fontSize: '0.65rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
              If already configured in the server's <code>.env</code> file, you can leave this blank.
            </p>
          </div>

          {/* History Panel */}
          <HistoryPanel 
            history={history}
            activeIndex={activeHistoryIndex}
            onSelectHistory={handleSelectHistory}
            onClearHistory={handleClearHistory}
          />
        </aside>

        {/* Workspace */}
        <div className={`workspace ${!result && !isLoading && !error ? 'workspace-full' : ''}`}>
          {/* Uploader Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <DocumentUploader 
              onFileSelected={handleFileSelected}
              selectedFile={selectedFile}
              onRemoveFile={handleRemoveFile}
              isLoading={isLoading}
            />

            {selectedFile && !selectedFile.isMock && !result && !isLoading && (
              <button 
                className="btn-primary"
                onClick={handleProcessDocument}
                disabled={isLoading}
              >
                Translate & Verify Document
              </button>
            )}

            {error && (
              <div className="error-box">
                <span className="error-title">Processing Error</span>
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="loading-container">
              <div className="spinner"></div>
              <div style={{ textAlign: 'center' }}>
                <div className="loading-text">Analyzing Document...</div>
                <div className="loading-subtext">Gemini is transcribing handwritten regional text, translating it, and checking validity flags.</div>
              </div>
            </div>
          )}

          {/* Results Area */}
          {result && !isLoading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <ResultTabs result={result} />
              <VerificationPanel 
                verificationFlags={result.verificationFlags} 
                missingOrExpiredInfo={result.missingOrExpiredInfo} 
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
