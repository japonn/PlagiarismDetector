import React, { useState, useEffect } from 'react';
import './AnimatedResult.css';

function AnimatedResult({ result, index, onDetailsClick }) {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  const targetProgress = result.similarity * 100;

  useEffect(() => {
    // Delay animation based on index (staggered effect)
    const showDelay = setTimeout(() => {
      setIsVisible(true);
    }, index * 150); // 150ms delay between each item

    return () => clearTimeout(showDelay);
  }, [index]);

  useEffect(() => {
    if (!isVisible) return;

    // Animate progress bar
    const duration = 1000; // 1 second
    const startTime = Date.now();

    const animateProgress = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function (ease-out)
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = easedProgress * targetProgress;

      setAnimatedProgress(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animateProgress);
      }
    };

    requestAnimationFrame(animateProgress);
  }, [isVisible, targetProgress]);

  const getSimilarityColor = (score) => {
    if (score >= 0.8) return 'danger';
    if (score >= 0.5) return 'warning';
    return 'success';
  };

  const getSimilarityVariant = (score) => {
    if (score >= 0.8) return 'danger';
    if (score >= 0.5) return 'warning';
    return 'info';
  };

  if (!isVisible) {
    return <tr style={{opacity: 0}}><td colSpan="4"></td></tr>;
  }

  return (
    <tr className="animated-result-row fade-in-up" style={{animationDelay: `${index * 150}ms`}}>
      <td>
        <span className={`modern-badge modern-badge-${getSimilarityVariant(result.similarity)}`}>
          #{index + 1}
        </span>
      </td>
      <td>
        <strong>{result.target_filename}</strong>
        <br />
        <small style={{color: 'var(--text-muted)'}}>
          {result.target_lines} linii •
          {new Date(result.uploaded_at).toLocaleDateString('pl-PL')}
        </small>
      </td>
      <td style={{minWidth: '200px'}}>
        <div className="mb-2">
          <strong style={{fontSize: '1.125rem'}} className="animated-number">
            {animatedProgress.toFixed(1)}%
          </strong>
          <small style={{color: 'var(--text-muted)'}}> (średnia)</small>
        </div>
        <div className="modern-progress">
          <div
            className={`modern-progress-bar ${getSimilarityColor(result.similarity)}`}
            style={{width: `${animatedProgress}%`}}
          >
            <div className="progress-bar-shine"></div>
          </div>
        </div>
        <small style={{color: 'var(--text-muted)'}} className="d-block mt-2">
          📊 Line: {(result.line_score * 100).toFixed(1)}% |
          🔤 N-gram: {(result.ngram_score * 100).toFixed(1)}% |
          🔍 Winnowing: {(result.winnowing_score * 100).toFixed(1)}% |
          🎯 Token: {(result.token_ngram_score * 100).toFixed(1)}%
        </small>
        <small style={{color: 'var(--text-muted)'}} className="d-block mt-1">
          💬 Comments: {(result.comment_score * 100).toFixed(1)}% (dodatkowa info)
        </small>
      </td>
      <td>
        <button
          className="btn-modern-secondary hover-lift"
          style={{padding: '0.5rem 1rem', fontSize: '0.875rem'}}
          onClick={onDetailsClick}
        >
          🔎 Zobacz więcej
        </button>
      </td>
    </tr>
  );
}

export default AnimatedResult;
