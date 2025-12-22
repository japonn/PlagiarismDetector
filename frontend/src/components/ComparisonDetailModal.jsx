import React, { useState, useEffect } from 'react';
import { Modal, Row, Col, Card, Accordion, Badge, Button } from 'react-bootstrap';
import { Radar, Bar } from 'react-chartjs-2';
import CodeComparison from './CodeComparison';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';

// Rejestracja komponentów Chart.js
ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

function ComparisonDetailModal({ show, onHide, comparisonData }) {
  const [showCodeComparison, setShowCodeComparison] = useState(false);

  // Reset showCodeComparison when modal is closed
  useEffect(() => {
    if (!show) {
      setShowCodeComparison(false);
    }
  }, [show]);

  if (!comparisonData) return null;

  // Przygotowanie danych dla wykresu radarowego
  const radarData = {
    labels: ['Line Comparison', 'N-gram Analysis', 'Winnowing', 'Token N-gram', 'Comments'],
    datasets: [
      {
        label: 'Podobieństwo (%)',
        data: [
          comparisonData.line_score * 100,
          comparisonData.ngram_score * 100,
          comparisonData.winnowing_score * 100,
          comparisonData.token_ngram_score * 100,
          comparisonData.comment_score * 100
        ],
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgb(54, 162, 235)',
        borderWidth: 2,
        pointBackgroundColor: 'rgb(54, 162, 235)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(54, 162, 235)'
      }
    ]
  };

  const radarOptions = {
    scales: {
      r: {
        angleLines: {
          display: true
        },
        suggestedMin: 0,
        suggestedMax: 100,
        ticks: {
          stepSize: 20
        }
      }
    },
    plugins: {
      legend: {
        display: false
      }
    }
  };

  // Przygotowanie danych dla wykresu słupkowego
  const barData = {
    labels: ['Line', 'N-gram', 'Winnowing', 'Token', 'Comments'],
    datasets: [
      {
        label: 'Podobieństwo (%)',
        data: [
          comparisonData.line_score * 100,
          comparisonData.ngram_score * 100,
          comparisonData.winnowing_score * 100,
          comparisonData.token_ngram_score * 100,
          comparisonData.comment_score * 100
        ],
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
          'rgba(153, 102, 255, 0.7)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  const barOptions = {
    indexAxis: 'y',
    scales: {
      x: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: function(value) {
            return value + '%';
          }
        }
      }
    },
    plugins: {
      legend: {
        display: false
      }
    }
  };

  const getSimilarityBadge = (score) => {
    if (score >= 0.8) return 'danger';
    if (score >= 0.5) return 'warning';
    return 'success';
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title>Szczegółowe porównanie</Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        {/* Nagłówek z nazwami plików */}
        <Card className="mb-4">
          <Card.Body>
            <Row>
              <Col md={12} className="text-center mb-3">
                <h5 className="mb-3">
                  <Badge bg="secondary">{comparisonData.source_filename || 'Plik źródłowy'}</Badge>
                  {' vs '}
                  <Badge bg="secondary">{comparisonData.target_filename}</Badge>
                </h5>
                <h2 className="mb-0">
                  <Badge bg={getSimilarityBadge(comparisonData.similarity)}>
                    {(comparisonData.similarity * 100).toFixed(1)}%
                  </Badge>
                </h2>
                <small className="text-muted">Średnie podobieństwo (4 algorytmy główne)</small>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Wykresy */}
        <Row className="mb-4">
          <Col md={6}>
            <Card>
              <Card.Header>
                <strong>Wykres radarowy</strong>
              </Card.Header>
              <Card.Body>
                <Radar data={radarData} options={radarOptions} />
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card>
              <Card.Header>
                <strong>Wykres słupkowy</strong>
              </Card.Header>
              <Card.Body>
                <Bar data={barData} options={barOptions} />
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Szczegóły algorytmów */}
        <Card className="mb-4">
          <Card.Header>
            <strong>Szczegóły algorytmów</strong>
          </Card.Header>
          <Card.Body>
            <Accordion defaultActiveKey="0">
              {/* Line Comparison */}
              <Accordion.Item eventKey="0">
                <Accordion.Header>
                  <div className="d-flex justify-content-between w-100 pe-3">
                    <span>1. Line Comparison</span>
                    <Badge bg={getSimilarityBadge(comparisonData.line_score)}>
                      {(comparisonData.line_score * 100).toFixed(1)}%
                    </Badge>
                  </div>
                </Accordion.Header>
                <Accordion.Body>
                  <p><strong>Opis:</strong> Porównanie znormalizowanych linii kodu (usuwa białe znaki, komentarze)</p>
                  <Row>
                    <Col md={6}>
                      <ul className="list-unstyled">
                        <li>📊 <strong>Podobieństwo:</strong> {(comparisonData.line_score * 100).toFixed(2)}%</li>
                        <li>🔗 <strong>Matching lines:</strong> {comparisonData.line_details?.matching_lines || 'N/A'}</li>
                        <li>📄 <strong>Total lines (file 1):</strong> {comparisonData.line_details?.total_lines_file1 || 'N/A'}</li>
                      </ul>
                    </Col>
                    <Col md={6}>
                      <ul className="list-unstyled">
                        <li>📄 <strong>Total lines (file 2):</strong> {comparisonData.line_details?.total_lines_file2 || 'N/A'}</li>
                        <li>⏱️ <strong>Czas wykonania:</strong> {comparisonData.line_execution_time || 'N/A'}s</li>
                      </ul>
                    </Col>
                  </Row>
                </Accordion.Body>
              </Accordion.Item>

              {/* N-gram Analysis */}
              <Accordion.Item eventKey="1">
                <Accordion.Header>
                  <div className="d-flex justify-content-between w-100 pe-3">
                    <span>2. N-gram Analysis (n=5)</span>
                    <Badge bg={getSimilarityBadge(comparisonData.ngram_score)}>
                      {(comparisonData.ngram_score * 100).toFixed(1)}%
                    </Badge>
                  </div>
                </Accordion.Header>
                <Accordion.Body>
                  <p><strong>Opis:</strong> Porównanie 5-gramów tekstowych używając Jaccard similarity</p>
                  <Row>
                    <Col md={6}>
                      <ul className="list-unstyled">
                        <li>📊 <strong>Podobieństwo Jaccard:</strong> {(comparisonData.ngram_score * 100).toFixed(2)}%</li>
                        <li>🔗 <strong>Common n-grams:</strong> {comparisonData.ngram_details?.common_ngrams || 'N/A'}</li>
                        <li>📄 <strong>N-grams (file 1):</strong> {comparisonData.ngram_details?.total_ngrams_file1 || 'N/A'}</li>
                      </ul>
                    </Col>
                    <Col md={6}>
                      <ul className="list-unstyled">
                        <li>📄 <strong>N-grams (file 2):</strong> {comparisonData.ngram_details?.total_ngrams_file2 || 'N/A'}</li>
                        <li>⏱️ <strong>Czas wykonania:</strong> {comparisonData.ngram_execution_time || 'N/A'}s</li>
                      </ul>
                    </Col>
                  </Row>
                </Accordion.Body>
              </Accordion.Item>

              {/* Winnowing */}
              <Accordion.Item eventKey="2">
                <Accordion.Header>
                  <div className="d-flex justify-content-between w-100 pe-3">
                    <span>3. Winnowing (k=5, w=4)</span>
                    <Badge bg={getSimilarityBadge(comparisonData.winnowing_score)}>
                      {(comparisonData.winnowing_score * 100).toFixed(1)}%
                    </Badge>
                  </div>
                </Accordion.Header>
                <Accordion.Body>
                  <p><strong>Opis:</strong> Fingerprinting używany w Stanford MOSS - wykrywa skopiowany kod</p>
                  <Row>
                    <Col md={6}>
                      <ul className="list-unstyled">
                        <li>📊 <strong>Podobieństwo:</strong> {(comparisonData.winnowing_score * 100).toFixed(2)}%</li>
                        <li>🔗 <strong>Common fingerprints:</strong> {comparisonData.winnowing_details?.common_fingerprints || 'N/A'}</li>
                        <li>📄 <strong>Fingerprints (file 1):</strong> {comparisonData.winnowing_details?.total_fingerprints_file1 || 'N/A'}</li>
                      </ul>
                    </Col>
                    <Col md={6}>
                      <ul className="list-unstyled">
                        <li>📄 <strong>Fingerprints (file 2):</strong> {comparisonData.winnowing_details?.total_fingerprints_file2 || 'N/A'}</li>
                        <li>⏱️ <strong>Czas wykonania:</strong> {comparisonData.winnowing_execution_time || 'N/A'}s</li>
                      </ul>
                    </Col>
                  </Row>
                </Accordion.Body>
              </Accordion.Item>

              {/* Token N-gram */}
              <Accordion.Item eventKey="3">
                <Accordion.Header>
                  <div className="d-flex justify-content-between w-100 pe-3">
                    <span>4. Token N-gram (n=3)</span>
                    <Badge bg={getSimilarityBadge(comparisonData.token_ngram_score)}>
                      {(comparisonData.token_ngram_score * 100).toFixed(1)}%
                    </Badge>
                  </div>
                </Accordion.Header>
                <Accordion.Body>
                  <p><strong>Opis:</strong> Porównanie 3-gramów tokenów kodu - wykrywa podobną strukturę</p>
                  <Row>
                    <Col md={6}>
                      <ul className="list-unstyled">
                        <li>📊 <strong>Podobieństwo:</strong> {(comparisonData.token_ngram_score * 100).toFixed(2)}%</li>
                        <li>🔗 <strong>Common token n-grams:</strong> {comparisonData.token_details?.common_ngrams || 'N/A'}</li>
                        <li>📄 <strong>Tokens (file 1):</strong> {comparisonData.token_details?.tokens_file1 || 'N/A'}</li>
                      </ul>
                    </Col>
                    <Col md={6}>
                      <ul className="list-unstyled">
                        <li>📄 <strong>Tokens (file 2):</strong> {comparisonData.token_details?.tokens_file2 || 'N/A'}</li>
                        <li>⏱️ <strong>Czas wykonania:</strong> {comparisonData.token_execution_time || 'N/A'}s</li>
                      </ul>
                    </Col>
                  </Row>
                </Accordion.Body>
              </Accordion.Item>

              {/* Comment & String Analysis */}
              <Accordion.Item eventKey="4">
                <Accordion.Header>
                  <div className="d-flex justify-content-between w-100 pe-3">
                    <span>5. 💬 Comment & String Analysis (informacyjnie)</span>
                    <Badge bg={getSimilarityBadge(comparisonData.comment_score)}>
                      {(comparisonData.comment_score * 100).toFixed(1)}%
                    </Badge>
                  </div>
                </Accordion.Header>
                <Accordion.Body>
                  <p><strong>Opis:</strong> Wykrywa zapomniane komentarze i identyczne stringi (NIE wlicza się do średniej)</p>
                  <Row>
                    <Col md={6}>
                      <ul className="list-unstyled">
                        <li>📊 <strong>Podobieństwo:</strong> {(comparisonData.comment_score * 100).toFixed(2)}%</li>
                        <li>💬 <strong>Common comments:</strong> {comparisonData.comment_details?.common_comments || 'N/A'}</li>
                        <li>📝 <strong>Common strings:</strong> {comparisonData.comment_details?.common_strings || 'N/A'}</li>
                      </ul>
                    </Col>
                    <Col md={6}>
                      <ul className="list-unstyled">
                        <li>💬 <strong>Comments (file 1):</strong> {comparisonData.comment_details?.total_comments_file1 || 'N/A'}</li>
                        <li>💬 <strong>Comments (file 2):</strong> {comparisonData.comment_details?.total_comments_file2 || 'N/A'}</li>
                        <li>⏱️ <strong>Czas wykonania:</strong> {comparisonData.comment_execution_time || 'N/A'}s</li>
                      </ul>
                    </Col>
                  </Row>
                  <small className="text-muted">
                    <strong>Uwaga:</strong> Ten algorytm służy jako dodatkowa informacja i nie wpływa na główny wynik podobieństwa.
                  </small>
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          </Card.Body>
        </Card>

        {/* Przycisk do pokazania porównania kodu */}
        <div className="text-center mb-4">
          <Button
            variant={showCodeComparison ? "outline-secondary" : "primary"}
            size="lg"
            onClick={() => setShowCodeComparison(!showCodeComparison)}
          >
            {showCodeComparison ? "Ukryj porównanie kodu" : "Pokaż porównanie kodu (Side-by-Side)"}
          </Button>
        </div>

        {/* Porównanie kodu linia po linii - wyświetlane tylko gdy użytkownik kliknie przycisk */}
        {showCodeComparison && (
          <Card className="mb-4">
            <Card.Header>
              <strong>Porównanie kodu (Side-by-Side)</strong>
            </Card.Header>
            <Card.Body>
              <CodeComparison
                sourceId={comparisonData.source_id || comparisonData.file_id}
                targetId={comparisonData.target_id}
                sourceFilename={comparisonData.source_filename || 'Plik źródłowy'}
                targetFilename={comparisonData.target_filename}
              />
            </Card.Body>
          </Card>
        )}
      </Modal.Body>
    </Modal>
  );
}

export default ComparisonDetailModal;
