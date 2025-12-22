import React, { useState, useEffect } from 'react';
import { Spinner, Alert, Row, Col } from 'react-bootstrap';
import apiService from '../services/api';
import './CodeComparison.css';

function CodeComparison({ sourceId, targetId, sourceFilename, targetFilename }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sourceContent, setSourceContent] = useState('');
  const [targetContent, setTargetContent] = useState('');

  useEffect(() => {
    const fetchFiles = async () => {
      setLoading(true);
      setError('');

      if (!sourceId || !targetId) {
        setError(`Brak ID plików (sourceId: ${sourceId}, targetId: ${targetId})`);
        setLoading(false);
        return;
      }

      try {
        // Fetch both files in parallel
        const [sourceResponse, targetResponse] = await Promise.all([
          apiService.getFileContent(sourceId),
          apiService.getFileContent(targetId)
        ]);

        if (sourceResponse && sourceResponse.content && targetResponse && targetResponse.content) {
          setSourceContent(sourceResponse.content);
          setTargetContent(targetResponse.content);
        } else {
          setError('Brak zawartości w odpowiedzi z serwera');
        }
      } catch (err) {
        setError(err.response?.data?.error || err.message || 'Błąd podczas pobierania zawartości plików');
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();
  }, [sourceId, targetId]);

  if (loading) {
    return (
      <div className="text-center p-4">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Ładowanie...</span>
        </Spinner>
        <p className="mt-2">Wczytywanie plików...</p>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  const sourceLines = sourceContent.split('\n');
  const targetLines = targetContent.split('\n');

  return (
    <div className="code-comparison">
      <Row>
        <Col md={6} className="code-panel">
          <div className="code-header">
            <strong>{sourceFilename}</strong>
            <span className="text-muted ms-2">({sourceLines.length} linii)</span>
          </div>
          <div className="code-content">
            <pre>
              {sourceLines.map((line, idx) => (
                <div key={idx} className="code-line">
                  <span className="line-number">{idx + 1}</span>
                  <span className="line-content">{line || ' '}</span>
                </div>
              ))}
            </pre>
          </div>
        </Col>
        <Col md={6} className="code-panel">
          <div className="code-header">
            <strong>{targetFilename}</strong>
            <span className="text-muted ms-2">({targetLines.length} linii)</span>
          </div>
          <div className="code-content">
            <pre>
              {targetLines.map((line, idx) => (
                <div key={idx} className="code-line">
                  <span className="line-number">{idx + 1}</span>
                  <span className="line-content">{line || ' '}</span>
                </div>
              ))}
            </pre>
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default CodeComparison;
