import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { searchUsers, searchBooks } from '../services/api';

const TABS = ['Users', 'Books'];

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [query,   setQuery]   = useState('');
  const [tab,     setTab]     = useState(() => {
    const t = searchParams.get('tab');
    return TABS.includes(t) ? t : 'Users';
  });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  // Update tab if URL param changes (e.g. sidebar link)
  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && TABS.includes(t)) {
      setTab(t);
      setResults(null);
      setError('');
    }
  }, [searchParams]);

  const handleSearch = useCallback(async (e) => {
    e?.preventDefault();
    if (!query.trim() || query.trim().length < 2) {
      setError('Enter at least 2 characters to search.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = tab === 'Users'
        ? await searchUsers(query.trim())
        : await searchBooks(query.trim());
      setResults(data);
    } catch (err) {
      setError('Search failed. Please try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query, tab]);

  const handleTabChange = (newTab) => {
    setTab(newTab);
    setResults(null);
    setError('');
  };

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>📚 Search Reading Achievements</h1>
        <p>Search by name, email, phone number, or book title</p>
      </div>

      {/* Search Bar */}
      <form className="search-bar-wrapper" onSubmit={handleSearch}>
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={
              tab === 'Users'
                ? 'Search by name, email, or phone...'
                : 'Search by book title...'
            }
            autoFocus
          />
          <button type="submit" className="btn-search" disabled={loading}>
            {loading ? <span className="spinner-sm" /> : 'Search'}
          </button>
        </div>
      </form>

      {/* Tabs */}
      <div className="search-tabs">
        {TABS.map(t => (
          <button
            key={t}
            className={`tab-btn ${tab === t ? 'active' : ''}`}
            onClick={() => handleTabChange(t)}
          >
            {t === 'Users' ? '👤' : '📖'} {t}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Results */}
      {loading && (
        <div className="results-loading">
          {[1,2,3].map(i => <div key={i} className="skeleton-card" />)}
        </div>
      )}

      {!loading && results !== null && (
        <>
          <p className="results-count">
            {results.length} result{results.length !== 1 ? 's' : ''} found
          </p>
          {results.length === 0 ? (
            <div className="empty-results">
              <span>🔎</span>
              <p>No results found for "{query}"</p>
            </div>
          ) : tab === 'Users' ? (
            <div className="results-grid">
              {results.map(user => (
                <UserCard
                  key={user.id}
                  user={user}
                  onClick={() => navigate(`/user/${user.id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="book-results">
              {results.map(book => (
                <BookResultCard key={book.bookId} book={book} />
              ))}
            </div>
          )}
        </>
      )}

      {results === null && !loading && (
        <div className="search-placeholder">
          <div className="placeholder-icon">🌍</div>
          <h3>Search the global reading community</h3>
          <p>Find readers from anywhere in the world and see the books they've completed.</p>
          <div className="search-hints">
            <span className="hint">Try: "John Smith"</span>
            <span className="hint">Try: "john@example.com"</span>
            <span className="hint">Try: "Atomic Habits"</span>
            <span className="hint">Try: "+234..."</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── User Card ────────────────────────────────────────────────────────────────
function UserCard({ user, onClick }) {
  return (
    <div className="user-card" onClick={onClick}>
      <div className="user-avatar">
        {user.avatarUrl
          ? <img src={user.avatarUrl} alt={user.name} />
          : <span>{user.name.charAt(0).toUpperCase()}</span>
        }
      </div>
      <div className="user-info">
        <h3>{user.name}</h3>
        <p className="user-email">{user.email}</p>
        {user.country && <p className="user-country">🌍 {user.country}</p>}
        <div className="user-stats">
          <span className="stat-badge">
            🏆 {user.completedBooksCount} book{user.completedBooksCount !== 1 ? 's' : ''} completed
          </span>
        </div>
      </div>
      {user.completedBooksCount > 0 && (
        <div className="user-books-preview">
          {user.completedBooks.slice(0, 2).map(b => (
            <div key={b.bookId} className="book-preview-tag">
              {b.title.length > 20 ? b.title.slice(0, 20) + '…' : b.title}
            </div>
          ))}
        </div>
      )}
      <span className="card-arrow">›</span>
    </div>
  );
}

// ─── Book Result Card ─────────────────────────────────────────────────────────
function BookResultCard({ book }) {
  const navigate = useNavigate();
  return (
    <div className="book-result-card">
      <div className="book-result-header">
        <div className="book-cover-icon">📗</div>
        <div>
          <h3>{book.title}</h3>
          {book.author && <p className="book-author">by {book.author}</p>}
          <p className="reader-count">
            {book.readers.length} reader{book.readers.length !== 1 ? 's' : ''} completed this book
          </p>
        </div>
      </div>
      <div className="readers-list">
        {book.readers.map(reader => (
          <div
            key={reader.userId}
            className="reader-row"
            onClick={() => navigate(`/user/${reader.userId}`)}
          >
            <div className="reader-avatar">
              {reader.userName.charAt(0)}
            </div>
            <div className="reader-info">
              <span className="reader-name">{reader.userName}</span>
              {reader.country && (
                <span className="reader-country">🌍 {reader.country}</span>
              )}
            </div>
            <div className="reader-meta">
              <span>{reader.totalDays} days</span>
              <span className="cert-code">{reader.certificateCode}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
