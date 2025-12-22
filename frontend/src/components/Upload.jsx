import React, { useState } from 'react';
import apiService from '../services/api';

function Upload({ onUploadSuccess }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState([]);
  const [uploadResults, setUploadResults] = useState([]);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
    setError('');
    setUploadProgress([]);
    setUploadResults([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (files.length === 0) {
      setError('Wybierz przynajmniej jeden plik do przesłania');
      return;
    }

    setLoading(true);
    setError('');
    setUploadResults([]);

    // Inicjalizuj progress dla każdego pliku
    const initialProgress = files.map((file, index) => ({
      index,
      filename: file.name,
      status: 'pending',
      message: ''
    }));
    setUploadProgress(initialProgress);

    const results = [];

    // Przesyłaj pliki jeden po drugim
    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Update status na "uploading"
      setUploadProgress(prev => prev.map((item, idx) =>
        idx === i ? { ...item, status: 'uploading' } : item
      ));

      try {
        const response = await apiService.uploadFile(file);

        // Success
        setUploadProgress(prev => prev.map((item, idx) =>
          idx === i ? {
            ...item,
            status: 'success',
            message: 'Przesłano pomyślnie'
          } : item
        ));

        results.push({
          filename: file.name,
          success: true,
          data: response.file
        });

      } catch (err) {
        // Error
        const errorMsg = err.response?.data?.error || 'Błąd przesyłania';
        setUploadProgress(prev => prev.map((item, idx) =>
          idx === i ? {
            ...item,
            status: 'error',
            message: errorMsg
          } : item
        ));

        results.push({
          filename: file.name,
          success: false,
          error: errorMsg
        });
      }
    }

    setUploadResults(results);
    setLoading(false);

    // Reset form
    e.target.reset();
    setFiles([]);

    // Notify parent if any successful uploads
    if (results.some(r => r.success) && onUploadSuccess) {
      onUploadSuccess();
    }
  };

  const getProgressValue = (status) => {
    switch (status) {
      case 'success': return 100;
      case 'error': return 100;
      case 'uploading': return 50;
      default: return 0;
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        {/* File Input */}
        <div className="mb-4">
          <label style={{
            display: 'block',
            fontWeight: 600,
            marginBottom: '0.5rem',
            color: 'var(--text-primary)'
          }}>
            📁 Wybierz pliki do analizy
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            accept=".py,.java,.cpp,.c,.js,.jsx,.ts,.tsx"
            disabled={loading}
            multiple
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '2px solid var(--border-color)',
              borderRadius: 'var(--border-radius-md)',
              backgroundColor: 'var(--bg-secondary)',
              transition: 'all var(--transition-base)',
              cursor: 'pointer'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--primary-color)';
              e.target.style.backgroundColor = 'white';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--border-color)';
              e.target.style.backgroundColor = 'var(--bg-secondary)';
            }}
          />
          <small style={{
            display: 'block',
            marginTop: '0.5rem',
            color: 'var(--text-muted)',
            fontSize: '0.875rem'
          }}>
            Obsługiwane formaty: .py, .java, .cpp, .c, .js, .jsx, .ts, .tsx
            <br />
            💡 Przytrzymaj Ctrl (lub Cmd na Mac) aby wybrać wiele plików
          </small>
        </div>

        {files.length > 0 && !loading && (
          <div className="modern-alert modern-alert-info mb-3 fade-in">
            <strong>📋 Wybrane pliki ({files.length}):</strong>
            <div className="mt-2">
              {files.map((f, idx) => (
                <span key={idx} className="modern-badge modern-badge-info me-2 mb-2" style={{display: 'inline-block'}}>
                  {f.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="modern-alert modern-alert-danger mb-3 fade-in">
            <strong>⚠️ Błąd:</strong> {error}
          </div>
        )}

        {uploadProgress.length > 0 && (
          <div className="mb-4">
            <h6 style={{marginBottom: '1rem', color: 'var(--text-primary)'}}>
              📊 Postęp przesyłania:
            </h6>
            <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
              {uploadProgress.map((progress) => (
                <div
                  key={progress.index}
                  className="fade-in"
                  style={{
                    padding: '1rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius-md)',
                    backgroundColor: 'var(--bg-secondary)',
                    transition: 'all var(--transition-base)'
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <strong style={{color: 'var(--text-primary)'}}>{progress.filename}</strong>
                    <span style={{
                      fontSize: '0.875rem',
                      color: progress.status === 'error' ? '#ef4444' : 'var(--text-secondary)'
                    }}>
                      {progress.status === 'pending' && '⏳ Oczekiwanie'}
                      {progress.status === 'uploading' && '📤 Przesyłanie...'}
                      {progress.status === 'success' && '✅ Sukces'}
                      {progress.status === 'error' && '❌ Błąd'}
                    </span>
                  </div>
                  <div className="modern-progress">
                    <div
                      className={`modern-progress-bar ${
                        progress.status === 'success' ? 'success' :
                        progress.status === 'error' ? 'danger' : ''
                      }`}
                      style={{width: `${getProgressValue(progress.status)}%`}}
                    >
                      {progress.status === 'uploading' && (
                        <div className="progress-bar-shine"></div>
                      )}
                    </div>
                  </div>
                  {progress.message && (
                    <small style={{
                      display: 'block',
                      marginTop: '0.5rem',
                      color: progress.status === 'error' ? '#ef4444' : 'var(--text-muted)'
                    }}>
                      {progress.message}
                    </small>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {uploadResults.length > 0 && !loading && (
          <div className={`modern-alert modern-alert-${uploadResults.every(r => r.success) ? 'success' : 'warning'} mb-3 fade-in`}>
            <strong>📊 Podsumowanie przesyłania:</strong>
            <div className="mt-2">
              <div>
                ✅ Przesłano pomyślnie: <strong>{uploadResults.filter(r => r.success).length}</strong> / {uploadResults.length}
              </div>
              {uploadResults.some(r => !r.success) && (
                <div className="mt-2">
                  ❌ Błędy:
                  <div className="mt-1">
                    {uploadResults.filter(r => !r.success).map((r, idx) => (
                      <span key={idx} className="modern-badge modern-badge-danger me-2 mb-1" style={{display: 'inline-block'}}>
                        {r.filename}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <button
          className="btn-modern-primary"
          type="submit"
          disabled={loading || files.length === 0}
          style={{width: '100%'}}
        >
          {loading ? (
            <>
              ⏳ Przesyłanie {files.length} {files.length === 1 ? 'pliku' : 'plików'}...
            </>
          ) : (
            files.length > 0
              ? `📤 Prześlij ${files.length} ${files.length === 1 ? 'plik' : files.length < 5 ? 'pliki' : 'plików'}`
              : '📤 Prześlij pliki'
          )}
        </button>
      </form>
    </div>
  );
}

export default Upload;
