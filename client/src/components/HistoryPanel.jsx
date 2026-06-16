import React from 'react';

export default function HistoryPanel({ history = [], activeIndex, onSelectHistory, onClearHistory }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 className="section-title" style={{ margin: 0 }}>Document History</h3>
        {history.length > 0 && (
          <button 
            onClick={onClearHistory}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '0.75rem',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Clear All
          </button>
        )}
      </div>

      <div className="history-list">
        {history.length === 0 ? (
          <div className="history-empty">
            No documents processed yet.
          </div>
        ) : (
          history.map((item, idx) => (
            <div 
              key={item.id || idx}
              className={`history-item ${activeIndex === idx ? 'active' : ''}`}
              onClick={() => onSelectHistory(idx)}
            >
              <div className="history-meta">
                <span className="history-type">{item.documentType || "Document"}</span>
                <span className="history-date">{item.timestamp}</span>
              </div>
              <div className="history-title">{item.fileName}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
