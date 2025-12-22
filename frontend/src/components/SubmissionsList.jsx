import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Alert, Spinner, Badge, Form } from 'react-bootstrap';
import apiService from '../services/api';

function SubmissionsList({ onBatchCompare, refreshTrigger }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedForBatch, setSelectedForBatch] = useState(null);

  useEffect(() => {
    loadSubmissions();
  }, [refreshTrigger]);

  const loadSubmissions = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiService.getSubmissions();
      setSubmissions(response.submissions);
    } catch (err) {
      setError('Błąd podczas ładowania plików');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchCompare = () => {
    if (selectedForBatch && onBatchCompare) {
      onBatchCompare(selectedForBatch);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('pl-PL');
  };

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Ładowanie...</span>
          </Spinner>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card>
      <Card.Header>
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Przesłane pliki ({submissions.length})</h5>
          <Button
            variant="info"
            size="sm"
            disabled={!selectedForBatch}
            onClick={handleBatchCompare}
          >
            🔎 Porównaj z bazą
          </Button>
        </div>
      </Card.Header>
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}

        {submissions.length === 0 ? (
          <Alert variant="info">Brak przesłanych plików. Prześlij pliki aby rozpocząć analizę.</Alert>
        ) : (
          <Table responsive hover>
            <thead>
              <tr>
                <th width="50" className="text-center">Wybierz</th>
                <th>Nazwa pliku</th>
                <th>Język</th>
                <th>Rozmiar</th>
                <th>Linie</th>
                <th>Data przesłania</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((submission) => (
                <tr
                  key={submission.id}
                  className={selectedForBatch?.id === submission.id ? 'table-info' : ''}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedForBatch(submission)}
                >
                  <td className="text-center">
                    <Form.Check
                      type="radio"
                      name="batchCompare"
                      checked={selectedForBatch?.id === submission.id}
                      onChange={() => setSelectedForBatch(submission)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </td>
                  <td>
                    <strong>{submission.filename}</strong>
                  </td>
                  <td>
                    <Badge bg="secondary">{submission.language}</Badge>
                  </td>
                  <td>
                    {formatFileSize(submission.size)}
                  </td>
                  <td>
                    {submission.lines}
                  </td>
                  <td>
                    {formatDate(submission.uploaded_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card.Body>
    </Card>
  );
}

export default SubmissionsList;
