
import { useState, useCallback } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { useLocalStorage } from './hook/useLocalStorage';
import ThemeToggle from './components/ThemeToggle';
import DiaryForm from './components/DiaryForm';
import SearchBar from './components/SearchBar';
import EntryList from './components/EntryList';
import StatsDashboard from './components/StatsDashboard';
import ConfirmModal from './components/ConfirmModal';
import { exportEntryAsText, formatDate } from './utils/exportUtils';
import './App.css';

const API_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:9090';

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid email or password');
      }

      onLogin(email);
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please try again.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand-icon">📔</div>

        <p className="login-eyebrow">YOUR PERSONAL SPACE</p>
        <h1>Welcome back</h1>
        <p className="login-description">
          Your thoughts, memories and moments are waiting for you.
        </p>

        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="password">Password</label>
          <div className="login-password-wrapper">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="login-show-password"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in to your diary'}
            {!loading && <span>→</span>}
          </button>
        </form>

        <p className="login-footer">
          A quiet place for everything on your mind.
        </p>
      </div>
    </div>
  );
}

function AppContent() {
  const [userEmail, setUserEmail] = useState(
    () => localStorage.getItem('per-diary-user')
  );

  const [entries, setEntries] = useLocalStorage('diary-entries', []);
  const [draft, setDraft] = useLocalStorage('diary-draft', null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingEntry, setEditingEntry] = useState(null);
  const [viewingEntry, setViewingEntry] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const handleLogin = (email) => {
    localStorage.setItem('per-diary-user', email);
    setUserEmail(email);
  };

  const handleLogout = () => {
    localStorage.removeItem('per-diary-user');
    setUserEmail(null);
    setEditingEntry(null);
    setViewingEntry(null);
    setSearchTerm('');
  };

  const handleSave = useCallback((entry) => {
    setEntries(prev => {
      const exists = prev.find(e => e.id === entry.id);

      if (exists) {
        return prev.map(e => e.id === entry.id ? entry : e).sort(
          (a, b) => new Date(b.date) - new Date(a.date)
        );
      }

      return [entry, ...prev].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      );
    });

    setEditingEntry(null);
    setViewingEntry(null);
  }, [setEntries]);

  const handleEdit = useCallback((entry) => {
    setEditingEntry(entry);
    setViewingEntry(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDelete = useCallback(() => {
    if (!deleteId) return;

    setEntries(prev => prev.filter(e => e.id !== deleteId));
    setDeleteId(null);

    if (viewingEntry?.id === deleteId) {
      setViewingEntry(null);
    }

    if (editingEntry?.id === deleteId) {
      setEditingEntry(null);
      setDraft(null);
    }
  }, [deleteId, setEntries, viewingEntry, editingEntry, setDraft]);

  const handleDraftChange = useCallback((newDraft) => {
    setDraft(newDraft);
  }, [setDraft]);

  const handleExport = (entry) => {
    exportEntryAsText(entry);
  };

  if (!userEmail) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <div className="container">
        <div className="top-bar">
          <ThemeToggle />

          <button
            className="diary-logout"
            onClick={handleLogout}
          >
            Logout ↗
          </button>
        </div>

        <header className="header">
          <span className="header-icon">📔</span>
          <h1>My Personal Diary</h1>
          <p>Capture your thoughts, one day at a time</p>
          <p className="diary-user">Signed in as {userEmail}</p>
        </header>

        <StatsDashboard entries={entries} />

        <DiaryForm
          onSave={handleSave}
          editingEntry={editingEntry}
          onCancelEdit={() => setEditingEntry(null)}
          draft={draft}
          onDraftChange={handleDraftChange}
        />

        {viewingEntry ? (
          <div className="full-entry animate-fade-in">
            <div className="full-entry-header">
              <h2>{viewingEntry.title}</h2>

              <div className="full-entry-meta">
                <span>📅 {formatDate(viewingEntry.date)}</span>
                {viewingEntry.mood && (
                  <span>{viewingEntry.mood} Mood</span>
                )}
                <span>
                  📝 {viewingEntry.content.split(/\s+/).filter(w => w).length} words
                </span>
              </div>
            </div>

            <div className="full-entry-content">
              {viewingEntry.content}
            </div>

            <div className="full-entry-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setViewingEntry(null)}
              >
                ← Back to Entries
              </button>

              <button
                className="btn btn-primary"
                onClick={() => handleEdit(viewingEntry)}
              >
                ✏️ Edit
              </button>

              <button
                className="btn export-btn"
                onClick={() => handleExport(viewingEntry)}
              >
                📥 Export
              </button>
            </div>
          </div>
        ) : (
          <div className="entries-section">
            <div className="section-header">
              <h2 className="section-title">📖 Previous Entries</h2>
              <span className="entry-count">{entries.length} total</span>
            </div>

            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
            />

            <EntryList
              entries={entries}
              onView={setViewingEntry}
              onEdit={handleEdit}
              onDelete={setDeleteId}
              searchTerm={searchTerm}
            />
          </div>
        )}

        <ConfirmModal
          isOpen={!!deleteId}
          onClose={() => setDeleteId(null)}
          onConfirm={handleDelete}
          title="Delete Entry?"
          message="This action cannot be undone. Are you sure you want to delete this diary entry?"
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
