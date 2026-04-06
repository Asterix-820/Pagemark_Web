import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { searchUsers, getMe } from '../services/api';

export default function UserProfilePage() {
  const { userId }  = useParams();
  const navigate    = useNavigate();
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    const isOwnProfile = userId === 'me';

    const fetcher = isOwnProfile
      ? getMe()
      : searchUsers(userId).then(data => {
          const found = Array.isArray(data) ? data.find(u => u.id === userId) : null;
          if (!found) throw new Error('User not found');
          return found;
        });

    fetcher
      .then(data => setUser(data))
      .catch(() => setError('Could not load user profile.'))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return (
    <div className="profile-page">
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
        <div className="spinner" />
      </div>
    </div>
  );

  if (error || !user) return (
    <div className="profile-page">
      <p style={{ color: 'red' }}>{error || 'User not found.'}</p>
    </div>
  );

  const fmt = (d) => new Date(d).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <div className="profile-page">
      <button
        onClick={() => navigate(-1)}
        style={{ marginBottom: 20, background: 'none', color: '#888', fontSize: '0.9rem' }}
      >
        ← Back to Search
      </button>

      {/* Header */}
      <div className="profile-header">
        <div className="profile-avatar">
          {user.avatarUrl
            ? <img src={user.avatarUrl} alt={user.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
            : user.name.charAt(0).toUpperCase()
          }
        </div>
        <div>
          <h2 className="profile-name">{user.name}</h2>
          <div className="profile-meta">
            <span>✉️ {user.email}</span>
            {user.phone   && <span>📞 {user.phone}</span>}
            {user.country && <span>🌍 {user.country}</span>}
          </div>
          <div className="profile-stats">
            <div className="profile-stat">
              <span className="num">{user.completedBooksCount}</span>
              <span className="lbl">Books Completed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Completed Books */}
      <h3 style={{ marginBottom: 16, fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>
        📚 Completed Books ({user.completedBooks?.length || 0})
      </h3>

      {!user.completedBooks || user.completedBooks.length === 0 ? (
        <p style={{ color: '#aaa', textAlign: 'center', padding: 40 }}>
          No completed books yet.
        </p>
      ) : (
        <div className="completed-books">
          {user.completedBooks.map(book => (
            <div
              key={book.bookId}
              className="completed-book-card"
              onClick={() => navigate(`/verify/${book.certificateCode}`)}
            >
              <div className="book-icon">📗</div>
              <div className="book-details">
                <h4>{book.title}</h4>
                <p>
                  {book.author && `by ${book.author} · `}
                  Completed {fmt(book.completedDate)} · {book.totalDays} days
                </p>
                <p style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#bbb', marginTop: 2 }}>
                  {book.certificateCode}
                </p>
              </div>
              <div className="cert-view-btn">View Certificate</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
