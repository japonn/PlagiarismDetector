import React, { useState, useEffect } from 'react';
import './ModernLoader.css';

function ModernLoader({ message = "Ładowanie...", showProgress = false }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!showProgress) return;

    // Simulate progress animation
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return prev;
        // Slower progress as we approach 100%
        const increment = Math.random() * (100 - prev) * 0.1;
        return Math.min(prev + increment, 95);
      });
    }, 200);

    return () => clearInterval(interval);
  }, [showProgress]);

  return (
    <div className="modern-loader-container fade-in">
      {/* Animated Spinner */}
      <div className="modern-spinner-wrapper">
        <div className="modern-spinner">
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-icon">🔍</div>
        </div>
      </div>

      {/* Message */}
      <p className="modern-loader-message">{message}</p>

      {/* Animated Progress Bar */}
      {showProgress && (
        <div className="modern-loader-progress">
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{ width: `${progress}%` }}
            >
              <div className="progress-bar-shine"></div>
            </div>
          </div>
          <p className="progress-text">{Math.round(progress)}%</p>
        </div>
      )}

      {/* Animated Dots */}
      <div className="loading-dots">
        <span className="dot"></span>
        <span className="dot"></span>
        <span className="dot"></span>
      </div>
    </div>
  );
}

export default ModernLoader;
