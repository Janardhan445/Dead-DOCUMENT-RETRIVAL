import React from 'react';

export default function VerificationPanel({ verificationFlags, missingOrExpiredInfo }) {
  const flags = verificationFlags || [];
  const missing = missingOrExpiredInfo || [];
  const hasFlags = flags.length > 0;
  const hasMissing = missing.length > 0;

  if (!hasFlags && !hasMissing) {
    return (
      <div className="card">
        <h2 className="card-header-title">Verification & Validity</h2>
        <div className="verification-list">
          <div className="verification-item success">
            <span className="verification-status-icon">✓</span>
            <div className="verification-item-content">
              <div className="verification-item-title">Fully Validated</div>
              <div className="verification-item-desc">No issues or missing fields were identified in this document.</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ gap: '1.5rem' }}>
      <div>
        <h2 className="card-header-title">Verification & Validity</h2>
        <p className="card-header-desc">AI analysis of timestamps, signatures, stamps, and standard document requirements.</p>
      </div>

      {hasFlags && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="section-title">Validity Status</div>
          <div className="verification-list">
            {flags.map((flag, idx) => {
              const statusClass = flag.status === 'success' ? 'success' : flag.status === 'error' ? 'error' : 'warning';
              const icon = flag.status === 'success' ? '✓' : flag.status === 'error' ? '✗' : '⚠';
              return (
                <div key={idx} className={`verification-item ${statusClass}`}>
                  <span className="verification-status-icon">{icon}</span>
                  <div className="verification-item-content">
                    <div className="verification-item-title" style={{ textTransform: 'capitalize' }}>
                      {flag.status === 'success' ? 'Verified' : flag.status === 'error' ? 'Invalid / Expired' : 'Action Required'}
                    </div>
                    <div className="verification-item-desc">{flag.message}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {hasMissing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="section-title">Missing or Critical Information</div>
          <div className="missing-list">
            {missing.map((info, idx) => (
              <div key={idx} className="missing-item">
                <div style={{ paddingRight: '1rem' }}>
                  <div className="missing-name">{info.item}</div>
                  <div className="missing-desc">{info.description}</div>
                </div>
                <span className={`badge ${info.severity || 'low'}`}>{info.severity}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
