import React, { useState } from 'react';

export default function ResultTabs({ result }) {
  const [activeTab, setActiveTab] = useState('summary');

  if (!result) return null;

  const {
    documentType,
    detectedLanguages = [],
    extractedFields = {},
    transcription,
    translation,
    plainLanguageSummary,
  } = result;

  const {
    holderName = "Unknown",
    documentId = "Unknown",
    issueDate = "Unknown",
    expiryDate = "N/A",
    issuingAuthority = "Unknown",
    otherKeyFields = {}
  } = extractedFields || {};

  return (
    <div className="card results-card">
      <div className="tabs-nav">
        <button 
          className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
          onClick={() => setActiveTab('summary')}
        >
          Summary & Meaning
        </button>
        <button 
          className={`tab-btn ${activeTab === 'transcription' ? 'active' : ''}`}
          onClick={() => setActiveTab('transcription')}
        >
          Transcribed Text
        </button>
        <button 
          className={`tab-btn ${activeTab === 'translation' ? 'active' : ''}`}
          onClick={() => setActiveTab('translation')}
        >
          Translation (EN)
        </button>
        <button 
          className={`tab-btn ${activeTab === 'json' ? 'active' : ''}`}
          onClick={() => setActiveTab('json')}
        >
          JSON Metadata
        </button>
      </div>

      <div className="tabs-content">
        {/* Summary Tab */}
        <div className={`tab-pane ${activeTab === 'summary' ? 'active' : ''}`}>
          <div className="details-grid">
            <div className="detail-card">
              <div className="detail-label">Document Type</div>
              <div className="detail-value highlight">{documentType || "Not Detected"}</div>
            </div>
            <div className="detail-card">
              <div className="detail-label">Languages Detected</div>
              <div className="detail-value">{detectedLanguages.join(', ') || "None"}</div>
            </div>
            <div className="detail-card">
              <div className="detail-label">Holder Name</div>
              <div className="detail-value">{holderName}</div>
            </div>
            <div className="detail-card">
              <div className="detail-label">Document ID</div>
              <div className="detail-value" style={{ fontFamily: 'var(--font-mono)' }}>{documentId}</div>
            </div>
            <div className="detail-card">
              <div className="detail-label">Issue Date</div>
              <div className="detail-value">{issueDate}</div>
            </div>
            <div className="detail-card">
              <div className="detail-label">Expiry Date</div>
              <div className={`detail-value ${expiryDate !== 'N/A' && expiryDate !== 'Unknown' ? 'highlight' : ''}`}>{expiryDate}</div>
            </div>
            <div className="detail-card" style={{ gridColumn: 'span 2' }}>
              <div className="detail-label">Issuing Authority</div>
              <div className="detail-value">{issuingAuthority}</div>
            </div>
          </div>

          {/* Nested Key Fields */}
          {otherKeyFields && Object.keys(otherKeyFields).length > 0 && (
            <div className="nested-fields">
              <div className="nested-title">Extracted Document Data</div>
              <div className="nested-grid">
                {Object.entries(otherKeyFields).map(([key, val]) => (
                  <React.Fragment key={key}>
                    <div className="nested-label">{key}</div>
                    <div className="nested-val">{typeof val === 'object' ? JSON.stringify(val) : String(val)}</div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Plain English Meaning */}
          <div>
            <div className="section-title" style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>Plain Language Explanation</div>
            <div className="text-box">
              {plainLanguageSummary || "No plain language explanation generated."}
            </div>
          </div>
        </div>

        {/* Transcription Tab */}
        <div className={`tab-pane ${activeTab === 'transcription' ? 'active' : ''}`}>
          <div className="section-title">Raw Transcribed Text (Regional / English)</div>
          <div className="text-box" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>
            {transcription || "No transcription generated."}
          </div>
        </div>

        {/* Translation Tab */}
        <div className={`tab-pane ${activeTab === 'translation' ? 'active' : ''}`}>
          <div className="section-title">English Translation</div>
          <div className="text-box translation">
            {translation || "No translation generated."}
          </div>
        </div>

        {/* JSON Tab */}
        <div className={`tab-pane ${activeTab === 'json' ? 'active' : ''}`}>
          <div className="section-title">Machine Readable Metadata (JSON)</div>
          <div className="code-wrapper">
            <pre>
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
