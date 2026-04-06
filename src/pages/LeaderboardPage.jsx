import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import '../leaderboard.css';

const CATEGORIES = [
  { key: 'booksCompleted', label: '📚 Books',   title: 'Most Books Completed' },
  { key: 'pagesRead',      label: '📖 Pages',   title: 'Most Pages Read'      },
  { key: 'fastestBook',    label: '⚡ Fastest', title: 'Fastest Readers'      },
  { key: 'readingStreak',  label: '🔥 Streak',  title: 'Reading Streaks'      },
];

const MEDALS = ['🥇', '🥈', '🥉'];

export default function LeaderboardPage() {
  const navigate         = useNavigate();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [activeTab, setActiveTab] = useState('booksCompleted');

  useEffect(() => {
    api.get('/leaderboard')
      .then(r => setData(r.data))
      .catch(() => setError('Failed to load leaderboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="leaderboard-page">
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
        <div className="spinner" />
      </div>
    </div>
  );

  if (error) return (
    <div className="leaderboard-page">
      <div className="alert alert-error">{error}</div>
    </div>
  );

  const activeData = data?.[activeTab];

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-header">
        <h1>🏆 Global Leaderboard</h1>
        <p>The world's most dedicated readers — updated every 15 minutes</p>
      </div>

      {/* Category tabs */}
      <div className="leaderboard-tabs">
        {CATEGORIES.map(cat => (
          <button
            key={cat.key}
            className={`lb-tab ${activeTab === cat.key ? 'active' : ''}`}
            onClick={() => setActiveTab(cat.key)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {activeData && (
        <>
          <p className="lb-description">{activeData.description}</p>

          {/* Podium — top 3 */}
          {activeData.entries.length >= 3 && (
            <Podium entries={activeData.entries.slice(0, 3)} />
          )}

          {/* Full table */}
          <div className="lb-table">
            {activeData.entries.map((entry, i) => (
              <LeaderboardRow
                key={entry.userId}
                entry={entry}
                onClick={() => navigate(`/user/${entry.userId}`)}
              />
            ))}
          </div>

          <p className="lb-updated">
            Last updated: {new Date(activeData.lastUpdated).toLocaleTimeString()}
          </p>
        </>
      )}
    </div>
  );
}

// ─── Podium ───────────────────────────────────────────────────────────────────
function Podium({ entries }) {
  // Visual order: 2nd | 1st | 3rd
  const order   = [entries[1], entries[0], entries[2]];
  const heights = [80, 110, 60];
  const medals  = ['🥈', '🥇', '🥉'];

  return (
    <div className="lb-podium">
      {order.map((entry, i) => (
        <div key={entry.userId} className="podium-slot">
          <div className="podium-medal">{medals[i]}</div>
          <div className={`podium-avatar ${i === 1 ? 'first' : ''}`}>
            {entry.avatarUrl
              ? <img src={entry.avatarUrl} alt={entry.userName} />
              : entry.userName.charAt(0).toUpperCase()
            }
          </div>
          <div className="podium-name">{entry.userName.split(' ')[0]}</div>
          <div className="podium-score">{entry.scoreLabel}</div>
          <div
            className={`podium-bar ${i === 1 ? 'gold' : 'silver'}`}
            style={{ height: heights[i] }}
          >
            #{entry.rank}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Leaderboard Row ──────────────────────────────────────────────────────────
function LeaderboardRow({ entry, onClick }) {
  const medal = entry.rank <= 3 ? MEDALS[entry.rank - 1] : null;

  return (
    <div
      className={`lb-row ${entry.isCurrentUser ? 'current-user' : ''}`}
      onClick={onClick}
    >
      <span className="lb-rank">
        {medal || `#${entry.rank}`}
      </span>
      <div className="lb-avatar">
        {entry.avatarUrl
          ? <img src={entry.avatarUrl} alt={entry.userName} />
          : entry.userName.charAt(0).toUpperCase()
        }
      </div>
      <div className="lb-user-info">
        <span className="lb-name">{entry.userName}</span>
        {entry.isCurrentUser && <span className="lb-you-badge">You</span>}
        {entry.country && <span className="lb-country">🌍 {entry.country}</span>}
      </div>
      <span className="lb-score">{entry.scoreLabel}</span>
      <span className="lb-arrow">›</span>
    </div>
  );
}
