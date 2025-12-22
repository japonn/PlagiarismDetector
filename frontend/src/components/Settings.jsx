import React, { useState, useEffect } from 'react';

function Settings({ settings, onSettingsChange, onClose }) {
  const [localSettings, setLocalSettings] = useState(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleThresholdChange = (type, value) => {
    setLocalSettings(prev => ({
      ...prev,
      thresholds: {
        ...prev.thresholds,
        [type]: parseFloat(value)
      }
    }));
  };

  const handleWeightChange = (algorithm, value) => {
    setLocalSettings(prev => ({
      ...prev,
      weights: {
        ...prev.weights,
        [algorithm]: parseFloat(value)
      }
    }));
  };

  const handleAlgorithmToggle = (algorithm) => {
    setLocalSettings(prev => ({
      ...prev,
      enabledAlgorithms: {
        ...prev.enabledAlgorithms,
        [algorithm]: !prev.enabledAlgorithms[algorithm]
      }
    }));
  };

  const handleSave = () => {
    onSettingsChange(localSettings);
    onClose();
  };

  const handleReset = () => {
    const defaultSettings = {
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
    setLocalSettings(defaultSettings);
  };

  const totalWeight = Object.values(localSettings.weights).reduce((a, b) => a + b, 0);
  const isWeightValid = Math.abs(totalWeight - 1.0) < 0.01;

  return (
    <div className="modern-card fade-in">
      <div className="modern-card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">⚙️ Ustawienia Analizy</h5>
        <button
          className="btn-modern-secondary"
          style={{padding: '0.5rem 1rem', fontSize: '0.875rem'}}
          onClick={onClose}
        >
          ✕ Zamknij
        </button>
      </div>

      <div className="modern-card-body">
        {/* Progi podobieństwa */}
        <div className="mb-4">
          <h6 className="mb-3" style={{color: 'var(--text-primary)', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem'}}>
            📊 Progi Podobieństwa
          </h6>
          <p style={{fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem'}}>
            Określ, przy jakim poziomie podobieństwa system powinien wyświetlać ostrzeżenia
          </p>

          <div className="mb-3">
            <label style={{display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)'}}>
              🔴 Wysoki próg (High Similarity)
            </label>
            <div className="d-flex align-items-center gap-3">
              <input
                type="range"
                min="0.5"
                max="1.0"
                step="0.05"
                value={localSettings.thresholds.high}
                onChange={(e) => handleThresholdChange('high', e.target.value)}
                style={{flex: 1}}
                className="modern-slider"
              />
              <input
                type="number"
                min="0.5"
                max="1.0"
                step="0.05"
                value={localSettings.thresholds.high}
                onChange={(e) => handleThresholdChange('high', e.target.value)}
                style={{
                  width: '80px',
                  padding: '0.5rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  textAlign: 'center',
                  fontWeight: 600
                }}
              />
              <span className="modern-badge modern-badge-danger" style={{minWidth: '60px', textAlign: 'center'}}>
                {(localSettings.thresholds.high * 100).toFixed(0)}%
              </span>
            </div>
            <small style={{display: 'block', marginTop: '0.25rem', color: 'var(--text-muted)'}}>
              Podobieństwo ≥ {(localSettings.thresholds.high * 100).toFixed(0)}% zostanie oznaczone jako podejrzane
            </small>
          </div>

          <div className="mb-3">
            <label style={{display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)'}}>
              🟡 Średni próg (Medium Similarity)
            </label>
            <div className="d-flex align-items-center gap-3">
              <input
                type="range"
                min="0.3"
                max={localSettings.thresholds.high}
                step="0.05"
                value={localSettings.thresholds.medium}
                onChange={(e) => handleThresholdChange('medium', e.target.value)}
                style={{flex: 1}}
                className="modern-slider"
              />
              <input
                type="number"
                min="0.3"
                max={localSettings.thresholds.high}
                step="0.05"
                value={localSettings.thresholds.medium}
                onChange={(e) => handleThresholdChange('medium', e.target.value)}
                style={{
                  width: '80px',
                  padding: '0.5rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  textAlign: 'center',
                  fontWeight: 600
                }}
              />
              <span className="modern-badge modern-badge-warning" style={{minWidth: '60px', textAlign: 'center'}}>
                {(localSettings.thresholds.medium * 100).toFixed(0)}%
              </span>
            </div>
            <small style={{display: 'block', marginTop: '0.25rem', color: 'var(--text-muted)'}}>
              Podobieństwo ≥ {(localSettings.thresholds.medium * 100).toFixed(0)}% zostanie oznaczone jako średnie
            </small>
          </div>
        </div>

        {/* Wagi algorytmów */}
        <div className="mb-4">
          <h6 className="mb-3" style={{color: 'var(--text-primary)', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem'}}>
            ⚖️ Wagi Algorytmów
          </h6>
          <p style={{fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem'}}>
            Dostosuj wkład każdego algorytmu do końcowego wyniku (suma musi wynosić 1.0)
          </p>

          {!isWeightValid && (
            <div className="modern-alert modern-alert-warning mb-3">
              <strong>⚠️ Uwaga:</strong> Suma wag wynosi {totalWeight.toFixed(2)} - powinna wynosić 1.0
            </div>
          )}

          {[
            { key: 'line_score', name: 'Line Comparison', icon: '📏', desc: 'Porównanie linijka po linijce' },
            { key: 'ngram_score', name: 'N-gram Analysis', icon: '🔤', desc: 'Analiza sekwencji znaków' },
            { key: 'winnowing_score', name: 'Winnowing', icon: '🎯', desc: 'Fingerprinting algorytm' },
            { key: 'token_ngram_score', name: 'Token N-gram', icon: '🔢', desc: 'Analiza tokenów kodu' }
          ].map(({ key, name, icon, desc }) => (
            <div key={key} className="mb-3" style={{
              padding: '1rem',
              border: `2px solid ${localSettings.enabledAlgorithms[key] ? 'var(--border-color)' : '#e5e7eb'}`,
              borderRadius: 'var(--border-radius-md)',
              backgroundColor: localSettings.enabledAlgorithms[key] ? 'white' : '#f9fafb',
              opacity: localSettings.enabledAlgorithms[key] ? 1 : 0.6,
              transition: 'all var(--transition-base)'
            }}>
              <div className="d-flex align-items-center justify-content-between mb-2">
                <div className="d-flex align-items-center gap-2">
                  <span style={{fontSize: '1.25rem'}}>{icon}</span>
                  <div>
                    <strong style={{color: 'var(--text-primary)'}}>{name}</strong>
                    <div style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>{desc}</div>
                  </div>
                </div>
                <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer', marginBottom: 0}}>
                  <input
                    type="checkbox"
                    checked={localSettings.enabledAlgorithms[key]}
                    onChange={() => handleAlgorithmToggle(key)}
                    style={{width: '20px', height: '20px', cursor: 'pointer'}}
                  />
                </label>
              </div>

              {localSettings.enabledAlgorithms[key] && (
                <div className="d-flex align-items-center gap-3 mt-2">
                  <input
                    type="range"
                    min="0.0"
                    max="1.0"
                    step="0.05"
                    value={localSettings.weights[key]}
                    onChange={(e) => handleWeightChange(key, e.target.value)}
                    style={{flex: 1}}
                    className="modern-slider"
                  />
                  <input
                    type="number"
                    min="0.0"
                    max="1.0"
                    step="0.05"
                    value={localSettings.weights[key]}
                    onChange={(e) => handleWeightChange(key, e.target.value)}
                    style={{
                      width: '80px',
                      padding: '0.5rem',
                      border: '2px solid var(--border-color)',
                      borderRadius: 'var(--border-radius-sm)',
                      textAlign: 'center',
                      fontWeight: 600
                    }}
                  />
                  <span className="modern-badge modern-badge-info" style={{minWidth: '60px', textAlign: 'center'}}>
                    {(localSettings.weights[key] * 100).toFixed(0)}%
                  </span>
                </div>
              )}
            </div>
          ))}

          <div className="modern-alert modern-alert-info mt-3">
            <strong>📊 Suma wag:</strong> <span className={isWeightValid ? 'text-success' : 'text-danger'} style={{fontWeight: 'bold'}}>
              {totalWeight.toFixed(2)} / 1.0 {isWeightValid ? '✓' : '✗'}
            </span>
          </div>
        </div>

        {/* Przyciski */}
        <div className="d-flex gap-3 justify-content-end">
          <button
            className="btn-modern-secondary"
            onClick={handleReset}
          >
            🔄 Przywróć domyślne
          </button>
          <button
            className="btn-modern-primary"
            onClick={handleSave}
            disabled={!isWeightValid}
          >
            💾 Zapisz ustawienia
          </button>
        </div>
      </div>
    </div>
  );
}

export default Settings;
