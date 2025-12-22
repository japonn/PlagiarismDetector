import React, { useState, useEffect } from 'react';
import { Container, Button, Alert, Modal } from 'react-bootstrap';
import Upload from './components/Upload';
import BatchComparison from './components/BatchComparison';
import Settings from './components/Settings';
import ThemeToggle from './components/ThemeToggle';
import apiService from './services/api';
import './styles/modern-theme.css';

// Default settings
const DEFAULT_SETTINGS = {
  thresholds: {
    high: 0.8,
    medium: 0.5
  },
  weights: {
    line_score: 0.25,
    ngram_score: 0.25,
    winnowing_score: 0.25,
    token_ngram_score: 0.25
  },
  enabledAlgorithms: {
    line_score: true,
    ngram_score: true,
    winnowing_score: true,
    token_ngram_score: true
  }
};

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [apiStatus, setApiStatus] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showFileListModal, setShowFileListModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [settings, setSettings] = useState(() => {
    // Load settings from localStorage if available
    const savedSettings = localStorage.getItem('plagiarismDetectorSettings');
    return savedSettings ? JSON.parse(savedSettings) : DEFAULT_SETTINGS;
  });
  const [theme, setTheme] = useState(() => {
    // Load theme from localStorage or default to light
    const savedTheme = localStorage.getItem('plagiarismDetectorTheme');
    return savedTheme || 'light';
  });

  useEffect(() => {
    checkApiHealth();
    loadSubmissions();
  }, [refreshTrigger]);

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const checkApiHealth = async () => {
    try {
      const response = await apiService.healthCheck();
      setApiStatus(response.status === 'ok' ? 'connected' : 'error');
    } catch (err) {
      setApiStatus('error');
    }
  };

  const loadSubmissions = async () => {
    try {
      const response = await apiService.getSubmissions();
      setSubmissions(response.submissions || []);
    } catch (err) {
      console.error('Błąd ładowania plików:', err);
    }
  };

  const handleUploadSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
    setShowUploadModal(false);
  };

  const handleSelectFile = (file) => {
    setSelectedFile(file);
    setShowFileListModal(false);
  };

  const handleSettingsChange = (newSettings) => {
    setSettings(newSettings);
    // Save to localStorage
    localStorage.setItem('plagiarismDetectorSettings', JSON.stringify(newSettings));
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    // Save to localStorage
    localStorage.setItem('plagiarismDetectorTheme', newTheme);
  };

  const filteredSubmissions = submissions.filter(sub =>
    sub.filename?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.language?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="app-container">
      {/* Sticky Header */}
      <div className="sticky-header">
        <Container>
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <span style={{fontSize: '1.25rem'}}>🔍</span>
              <strong style={{fontSize: '1rem'}}>Plagiarism Detector</strong>
            </div>
            <div className="d-flex align-items-center gap-3">
              <ThemeToggle theme={theme} onThemeChange={handleThemeChange} />
              {apiStatus && (
                <div>
                  {apiStatus === 'connected' ? (
                    <span className="modern-badge modern-badge-success" style={{fontSize: '0.75rem', padding: '0.25rem 0.625rem'}}>✓ Connected</span>
                  ) : (
                    <span className="modern-badge modern-badge-danger" style={{fontSize: '0.75rem', padding: '0.25rem 0.625rem'}}>✗ Offline</span>
                  )}
                </div>
              )}
            </div>
          </div>
        </Container>
      </div>

      {/* Modern Hero Section */}
      <div className="hero-gradient">
        <Container>
          <div className="text-center">
            <h1 className="mb-2">🔍 Plagiarism Detector</h1>
            <p className="mb-3">System wykrywania plagiatu w kodzie źródłowym</p>
            <div className="d-flex justify-content-center gap-2 mb-3 flex-wrap">
              <span className="modern-badge modern-badge-info">4 Algorytmy</span>
              <span className="modern-badge modern-badge-info">Multi-język</span>
              <span className="modern-badge modern-badge-info">Real-time</span>
            </div>
            {apiStatus && (
              <div className="mt-2">
                {apiStatus === 'connected' ? (
                  <span className="modern-badge modern-badge-success">✓ API Connected</span>
                ) : (
                  <span className="modern-badge modern-badge-danger">✗ API Disconnected</span>
                )}
              </div>
            )}
          </div>
        </Container>
      </div>

      <Container>
        {apiStatus === 'error' && (
          <div className="modern-alert modern-alert-danger mb-3 fade-in">
            <strong>⚠️ Błąd połączenia z API!</strong>
            <br />
            <small>Upewnij się, że backend działa na http://localhost:5000</small>
            <br />
            <code>cd backend && python app.py</code>
          </div>
        )}

        {/* Główne przyciski akcji */}
        <div className="modern-card mb-4 fade-in">
          <div className="modern-card-body">
            <div className="d-flex gap-3 flex-wrap justify-content-center">
              <button
                className="btn-modern-primary"
                onClick={() => setShowUploadModal(true)}
              >
                📤 Prześlij pliki
              </button>
              <button
                className="btn-modern-secondary"
                onClick={() => setShowFileListModal(true)}
              >
                📋 Wybierz plik i porównaj
              </button>
              <button
                className="btn-modern-secondary"
                onClick={() => setShowSettingsModal(true)}
              >
                ⚙️ Ustawienia
              </button>
            </div>

            {selectedFile && (
              <div className="modern-alert modern-alert-success mt-3 mb-0 fade-in">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <strong>✓ Wybrany plik:</strong> {selectedFile.filename}
                    <div className="mt-1">
                      <span className="modern-badge modern-badge-info">{selectedFile.language}</span>
                      <span className="modern-badge modern-badge-info ms-2">{selectedFile.lines} linii</span>
                    </div>
                  </div>
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => setSelectedFile(null)}
                  >
                    ✕
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Wyniki porównania */}
        {selectedFile ? (
          <BatchComparison
            selectedFile={selectedFile}
            onClose={() => setSelectedFile(null)}
            settings={settings}
          />
        ) : (
          <div className="modern-card text-center fade-in">
            <div className="modern-card-body py-5">
              <h3 className="mb-4">
                <span className="text-gradient">👋 Witaj w systemie wykrywania plagiatu</span>
              </h3>
              <p className="mb-3" style={{color: 'var(--text-secondary)'}}>
                System analizuje kod źródłowy używając <strong>4 zaawansowanych algorytmów</strong>:
              </p>
              <div className="d-flex justify-content-center gap-3 mb-4 flex-wrap">
                <span className="modern-badge modern-badge-info">📊 Line Comparison</span>
                <span className="modern-badge modern-badge-info">🔤 N-gram Analysis</span>
                <span className="modern-badge modern-badge-info">🔍 Winnowing</span>
                <span className="modern-badge modern-badge-info">🎯 Token N-gram</span>
              </div>
              <p className="mb-4">
                <small style={{color: 'var(--text-muted)'}}>+ dodatkowa analiza komentarzy i stringów 💬</small>
              </p>
              <div className="modern-alert modern-alert-info text-start">
                <strong>💡 Szybki start:</strong>
                <ol className="mb-0 mt-2">
                  <li>Kliknij <strong>"Prześlij pliki"</strong> aby dodać nowe pliki do bazy</li>
                  <li>Kliknij <strong>"Wybierz plik i porównaj"</strong> aby wybrać plik do analizy</li>
                  <li>System automatycznie wykryje podobieństwa i pokaże szczegóły</li>
                </ol>
              </div>

              <div className="mt-4 pt-4" style={{borderTop: '1px solid var(--border-color)'}}>
                <small style={{color: 'var(--text-muted)'}}>
                  🎓 <strong>Praca inżynierska</strong> - Wykrywanie plagiatu w kodzie źródłowym
                </small>
              </div>
            </div>
          </div>
        )}
      </Container>

      <footer className="modern-footer text-center py-3 mt-4">
        <Container>
          <small style={{color: 'var(--text-muted)'}}>
            Praca inżynierska - System wykrywania plagiatu w kodzie źródłowym
          </small>
        </Container>
      </footer>

      {/* Modal - Upload plików */}
      <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>📤 Prześlij pliki</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Upload onUploadSuccess={handleUploadSuccess} />
        </Modal.Body>
      </Modal>

      {/* Modal - Ustawienia */}
      <Modal show={showSettingsModal} onHide={() => setShowSettingsModal(false)} size="lg">
        <Modal.Body style={{padding: 0}}>
          <Settings
            settings={settings}
            onSettingsChange={handleSettingsChange}
            onClose={() => setShowSettingsModal(false)}
          />
        </Modal.Body>
      </Modal>

      {/* Modal - Lista plików */}
      <Modal show={showFileListModal} onHide={() => setShowFileListModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>📋 Wybierz plik</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{padding: 0}}>
          {/* Wyszukiwarka */}
          <div style={{padding: '1rem 1rem 0.5rem 1rem'}}>
            <div className="modern-search-box" style={{marginBottom: 0}}>
              <span className="modern-search-icon">🔍</span>
              <input
                type="text"
                className="modern-search-input"
                placeholder="Szukaj pliku po nazwie lub języku..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Lista plików */}
          {filteredSubmissions.length === 0 ? (
            <div style={{padding: '0 1rem 1rem 1rem'}}>
              <Alert variant="info">
                {searchTerm ? 'Nie znaleziono plików pasujących do wyszukiwania' : 'Brak przesłanych plików. Prześlij pliki aby rozpocząć.'}
              </Alert>
            </div>
          ) : (
            <table className="modern-table" style={{borderRadius: 0, boxShadow: 'none'}}>
              <thead>
                <tr>
                  <th>📄 Nazwa pliku</th>
                  <th>💻 Język</th>
                  <th>📊 Linie</th>
                  <th>📅 Data</th>
                  <th>⚡ Akcja</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.map((sub, idx) => (
                  <tr
                    key={sub.id}
                    className="fade-in"
                    style={{
                      cursor: 'pointer',
                      animationDelay: `${idx * 50}ms`
                    }}
                    onClick={() => handleSelectFile(sub)}
                  >
                    <td>
                      <strong>{sub.filename}</strong>
                    </td>
                    <td>
                      <span className="modern-badge modern-badge-info">{sub.language}</span>
                    </td>
                    <td style={{color: 'var(--text-secondary)'}}>{sub.lines}</td>
                    <td style={{color: 'var(--text-muted)', fontSize: '0.875rem'}}>
                      {new Date(sub.uploaded_at).toLocaleDateString('pl-PL')}
                    </td>
                    <td>
                      <button
                        className="btn-modern-secondary hover-lift"
                        style={{padding: '0.375rem 0.875rem', fontSize: '0.875rem'}}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectFile(sub);
                        }}
                      >
                        ✓ Wybierz
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Modal.Body>
        <Modal.Footer>
          <small className="text-muted me-auto">
            Znaleziono: {filteredSubmissions.length} {filteredSubmissions.length === 1 ? 'plik' : 'plików'}
          </small>
          <Button variant="secondary" onClick={() => setShowFileListModal(false)}>
            Zamknij
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default App;
