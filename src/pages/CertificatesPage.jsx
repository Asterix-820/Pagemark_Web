import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyCertificates, verifyCertificate } from '../services/api';
import './CertificatesPage.css';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (d) =>
  new Date(d).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CertificatesPage() {
  const navigate = useNavigate();

  // My Certificates state
  const [certs,    setCerts]    = useState(null);
  const [certsLoading, setCertsLoading] = useState(true);
  const [certsError,   setCertsError]   = useState('');

  // Verifier state
  const [code,          setCode]          = useState('');
  const [verifyResult,  setVerifyResult]  = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError,   setVerifyError]   = useState('');

  // ── Fetch own certificates ──────────────────────────────────────────────────
  useEffect(() => {
    getMyCertificates()
      .then(data => setCerts(Array.isArray(data) ? data : []))
      .catch(() => setCertsError('Could not load your certificates.'))
      .finally(() => setCertsLoading(false));
  }, []);

  // ── Verify a certificate code ───────────────────────────────────────────────
  const handleVerify = async (e) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    setVerifyLoading(true);
    setVerifyError('');
    setVerifyResult(null);
    try {
      const data = await verifyCertificate(trimmed);
      setVerifyResult(data);
    } catch {
      setVerifyError('Certificate not found or has been revoked.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const clearVerify = () => {
    setVerifyResult(null);
    setVerifyError('');
    setCode('');
  };

  return (
    <div className="certs-page">

      {/* ── Page Header ───────────────────────────────────────────────────── */}
      <div className="certs-header">
        <div className="certs-header-icon">📜</div>
        <h1>Certificates</h1>
        <p>View your reading achievements and verify any certificate by code</p>
      </div>

      {/* ── Verifier Panel ────────────────────────────────────────────────── */}
      <div className="verify-panel">
        <div className="verify-panel-title">
          <span className="vp-icon">🔍</span>
          <h2>Verify a Certificate</h2>
        </div>
        <p className="verify-panel-sub">
          Enter a certificate code to confirm its authenticity
        </p>

        <form className="verify-input-row" onSubmit={handleVerify}>
          <input
            className="verify-code-input"
            type="text"
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. PM-A1B2C3"
            spellCheck={false}
          />
          <button
            type="submit"
            className="btn-verify"
            disabled={verifyLoading || !code.trim()}
          >
            {verifyLoading ? <span className="spinner-sm" /> : 'Verify'}
          </button>
        </form>

        {verifyError && (
          <div className="verify-result verify-result--error">
            <span className="vr-icon">❌</span>
            <div>
              <strong>Not Found</strong>
              <p>{verifyError}</p>
            </div>
          </div>
        )}

        {verifyResult && (
          <div className="verify-result verify-result--success">
            <div className="vr-success-header">
              <span className="vr-icon">✅</span>
              <div>
                <strong>Certificate Verified!</strong>
                <p>This certificate is authentic and on record.</p>
              </div>
              <button className="vr-close" onClick={clearVerify}>✕</button>
            </div>
            <div className="vr-details">
              <VrDetail label="Reader"    value={verifyResult.userName} />
              <VrDetail label="Book"      value={`"${verifyResult.bookTitle}"`} />
              {verifyResult.bookAuthor && (
                <VrDetail label="Author"  value={`by ${verifyResult.bookAuthor}`} />
              )}
              <VrDetail label="Completed" value={fmt(verifyResult.completedDate)} />
              <VrDetail label="Days"      value={`${verifyResult.totalDays} days`} />
              <VrDetail label="Pages"     value={verifyResult.totalPages} />
              <VrDetail label="Code"      value={verifyResult.certificateCode} mono />
            </div>
            <button
              className="btn-view-full"
              onClick={() => navigate(`/verify/${verifyResult.certificateCode}`)}
            >
              View Full Certificate →
            </button>
          </div>
        )}
      </div>

      {/* ── My Certificates ───────────────────────────────────────────────── */}
      <div className="certs-section">
        <h2 className="certs-section-title">
          🏆 My Certificates
          {certs && <span className="certs-count">{certs.length}</span>}
        </h2>

        {certsLoading && (
          <div className="certs-loading">
            {[1, 2, 3].map(i => <div key={i} className="skeleton-card" />)}
          </div>
        )}

        {certsError && (
          <div className="alert alert-error">{certsError}</div>
        )}

        {!certsLoading && certs !== null && certs.length === 0 && (
          <div className="certs-empty">
            <div className="certs-empty-icon">📚</div>
            <h3>No certificates yet</h3>
            <p>Complete a book in the PageMark app to earn your first certificate.</p>
          </div>
        )}

        {!certsLoading && certs && certs.length > 0 && (
          <div className="certs-grid">
            {certs.map(cert => (
              <CertCard
                key={cert.certificateCode}
                cert={cert}
                onView={() => navigate(`/verify/${cert.certificateCode}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Certificate Card ─────────────────────────────────────────────────────────
function CertCard({ cert, onView }) {
  return (
    <div className="cert-card">
      <div className="cert-card-ribbon">📗</div>

      <div className="cert-card-body">
        <h3 className="cert-card-title">{cert.bookTitle}</h3>
        {cert.bookAuthor && (
          <p className="cert-card-author">by {cert.bookAuthor}</p>
        )}

        <div className="cert-card-stats">
          <span className="cert-stat">
            <span className="cert-stat-icon">📅</span>
            {fmt(cert.completedDate)}
          </span>
          <span className="cert-stat">
            <span className="cert-stat-icon">⏱️</span>
            {cert.totalDays} days
          </span>
          <span className="cert-stat">
            <span className="cert-stat-icon">📄</span>
            {cert.totalPages} pages
          </span>
        </div>

        <div className="cert-card-code">{cert.certificateCode}</div>
      </div>

      <button className="cert-card-btn" onClick={onView}>
        View Certificate →
      </button>
    </div>
  );
}

// ─── Verify Result Detail Row ─────────────────────────────────────────────────
function VrDetail({ label, value, mono }) {
  return (
    <div className="vr-detail-row">
      <span className="vr-detail-label">{label}</span>
      <span className={`vr-detail-value${mono ? ' mono' : ''}`}>{value}</span>
    </div>
  );
}
