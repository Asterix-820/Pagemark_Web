import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://localhost:49930/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Restore token on import
const token = localStorage.getItem('pm_token');
if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// ─── Search ───────────────────────────────────────────────────────────────────
export const searchUsers = (q) =>
  api.get('/Search/users', { params: { q } }).then(r => r.data);

export const searchBooks = (q) =>
  api.get('/Search/books', { params: { q } }).then(r => r.data);

// ─── Certificates ─────────────────────────────────────────────────────────────
export const verifyCertificate = (code) =>
  api.get(`/Certificates/verify/${code}`).then(r => r.data);

// ─── Leaderboard ──────────────────────────────────────────────────────────────
export const getLeaderboard = () =>
  api.get('/Leaderboard').then(r => r.data);

export const getLeaderboardByCategory = (category) =>
  api.get(`/Leaderboard/${category}`).then(r => r.data);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const getMe = () =>
  api.get('/Auth/me').then(r => r.data);

export const loginUser = (email, password) =>
  api.post('/Auth/login', { email, password }).then(r => r.data);

// ─── Certificates ─────────────────────────────────────────────────────────────
export const getMyCertificates = () =>
  api.get('/Certificates/my').then(r => r.data);
