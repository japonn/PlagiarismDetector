import React, { useState } from 'react';
import { Card, Button, Alert, Spinner, Row, Col, ProgressBar } from 'react-bootstrap';
import apiService from '../services/api';

function Comparison({ selectedFiles, onClose }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);

  const handleCompare = async () => {
    if (selectedFiles.length !== 2) {
      setError('Wybierz dokładnie 2 pliki do porównania');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await apiService.compareFiles(
        selectedFiles[0].id,
        selectedFiles[1].id
      );
      setResults(response.comparison);
    } catch (err) {
      setError(err.response?.data?.error || 'Błąd podczas porównywania plików');
    } finally {
      setLoading(false);
    }
  };

  const getSimilarityColor = (score) => {
    if (score >= 0.8) return 'danger';
    if (score >= 0.5) return 'warning';
    return 'success';
  };

  return (
    <Card className="mt-4">
      <Card.Header className="d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Porównanie plików</h5>
        {onClose && (
          <Button variant="outline-secondary" size="sm" onClick={onClose}>
            Zamknij
          </Button>
        )}
      </Card.Header>
      <Card.Body>
        {selectedFiles.length === 2 ? (
          <>
            <Row className="mb-3">
              <Col md={5}>
                <Card bg="light">
                  <Card.Body>
                    <h6>Plik 1</h6>
                    <p className="mb-1"><strong>{selectedFiles[0].filename}</strong></p>
                    <small className="text-muted">{selectedFiles[0].language} • {selectedFiles[0].lines} linii</small>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={2} className="text-center d-flex align-items-center justify-content-center">
                <strong>VS</strong>
              </Col>
              <Col md={5}>
                <Card bg="light">
                  <Card.Body>
                    <h6>Plik 2</h6>
                    <p className="mb-1"><strong>{selectedFiles[1].filename}</strong></p>
                    <small className="text-muted">{selectedFiles[1].language} • {selectedFiles[1].lines} linii</small>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {error && <Alert variant="danger">{error}</Alert>}

            {!results && !loading && (
              <div className="text-center">
                <Button variant="primary" size="lg" onClick={handleCompare}>
                  Rozpocznij analizę
                </Button>
              </div>
            )}

            {loading && (
              <div className="text-center">
                <Spinner animation="border" role="status" className="mb-3">
                  <span className="visually-hidden">Analizowanie...</span>
                </Spinner>
                <p>Analizowanie podobieństwa...</p>
              </div>
            )}

            {results && (
              <div className="mt-4">
                <h5>Wyniki analizy</h5>
                <div className="mb-4">
                  <h6>Ogólne podobieństwo</h6>
                  <ProgressBar
                    now={results.similarity * 100}
                    label={`${(results.similarity * 100).toFixed(1)}%`}
                    variant={getSimilarityColor(results.similarity)}
                    style={{ height: '30px', fontSize: '16px' }}
                  />
                </div>

                {results.algorithms && results.algorithms.length > 0 ? (
                  <div>
                    <h6>Szczegóły algorytmów</h6>
                    {results.algorithms.map((algo, idx) => (
                      <Card key={idx} className="mb-2">
                        <Card.Body>
                          <div className="d-flex justify-content-between align-items-center">
                            <strong>{algo.name}</strong>
                            <span>{(algo.score * 100).toFixed(1)}%</span>
                          </div>
                          <ProgressBar
                            now={algo.score * 100}
                            variant={getSimilarityColor(algo.score)}
                            className="mt-2"
                          />
                        </Card.Body>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Alert variant="info">
                    {results.message || 'Funkcja porównania w trakcie implementacji'}
                  </Alert>
                )}
              </div>
            )}
          </>
        ) : (
          <Alert variant="warning">
            Wybierz dokładnie 2 pliki z listy aby rozpocząć porównanie
          </Alert>
        )}
      </Card.Body>
    </Card>
  );
}

export default Comparison;
