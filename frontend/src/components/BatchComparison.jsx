import React, { useState, useRef, useEffect } from 'react';
import { Table } from 'react-bootstrap';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import apiService from '../services/api';
import ComparisonDetailModal from './ComparisonDetailModal';
import ModernLoader from './ModernLoader';
import AnimatedResult from './AnimatedResult';

function BatchComparison({ selectedFile, onClose, settings }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedComparison, setSelectedComparison] = useState(null);
  const [showAllResults, setShowAllResults] = useState(false);
  const resultsRef = useRef(null);

  // Auto-compare po wybraniu pliku
  useEffect(() => {
    if (!selectedFile) return;

    const compareFile = async () => {
      setLoading(true);
      setError('');
      setResults(null);

      try {
        // Send weights with the request
        const response = await apiService.compareWithAll(selectedFile.id, settings.weights);
        setResults(response);
      } catch (err) {
        setError(err.response?.data?.error || 'Błąd podczas porównywania z bazą');
      } finally {
        setLoading(false);
      }
    };

    compareFile();
  }, [selectedFile, settings]);

  // Auto-scroll do wyników po załadowaniu
  useEffect(() => {
    if (results && resultsRef.current) {
      setTimeout(() => {
        const yOffset = -80; // Offset dla sticky header
        const element = resultsRef.current;
        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;

        window.scrollTo({
          top: y,
          behavior: 'smooth'
        });
      }, 300); // Small delay to ensure DOM is ready
    }
  }, [results]);

  const getSimilarityVariant = (score) => {
    if (score >= settings.thresholds.high) return 'danger';
    if (score >= settings.thresholds.medium) return 'warning';
    return 'info';
  };

  const exportToPDF = () => {
    if (!results || !selectedFile) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 14;

    // Header
    doc.setFillColor(102, 126, 234);
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('Raport Analizy Plagiatu', margin, 20);

    doc.setFontSize(11);
    doc.text('System Wykrywania Plagiatu w Kodzie Zrodlowym', margin, 30);

    // Reset colors
    doc.setTextColor(0, 0, 0);
    let yPos = 50;

    // Info o pliku
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Plik zrodlowy:', margin, yPos);
    yPos += 7;

    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Nazwa: ${selectedFile.filename}`, margin + 5, yPos);
    yPos += 6;
    doc.text(`Jezyk: ${selectedFile.language}`, margin + 5, yPos);
    yPos += 6;
    doc.text(`Liczba linii: ${selectedFile.lines}`, margin + 5, yPos);
    yPos += 10;

    // Info o porównaniu
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Zakres porownania:', margin, yPos);
    yPos += 7;

    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Porownano z ${results.total_compared} ${results.total_compared === 1 ? 'plikiem' : 'plikami'} ${results.source.language}`, margin + 5, yPos);
    yPos += 6;
    doc.text(`Data analizy: ${new Date().toLocaleString('pl-PL')}`, margin + 5, yPos);
    yPos += 12;

    // Wynik analizy
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Wynik analizy:', margin, yPos);
    yPos += 7;

    if (results.results.length === 0) {
      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      doc.text('Brak innych plikow w bazie do porownania', margin + 5, yPos);
    } else {
      const topResult = results.results[0];
      const similarity = (topResult.similarity * 100).toFixed(1);

      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');

      if (topResult.similarity >= 0.8) {
        doc.setTextColor(239, 68, 68);
        doc.text(`WYSOKIE PODOBIENSTWO: ${similarity}%`, margin + 5, yPos);
        doc.setTextColor(0, 0, 0);
        yPos += 6;
        doc.text(`Plik jest bardzo podobny do "${topResult.target_filename}"`, margin + 5, yPos);
      } else if (topResult.similarity >= 0.5) {
        doc.setTextColor(245, 158, 11);
        doc.text(`Srednie podobienstwo: ${similarity}%`, margin + 5, yPos);
        doc.setTextColor(0, 0, 0);
        yPos += 6;
        doc.text(`Plik ma pewne podobienstwa do "${topResult.target_filename}"`, margin + 5, yPos);
      } else {
        doc.setTextColor(16, 185, 129);
        doc.text(`Brak podejrzanych podobienst`, margin + 5, yPos);
        doc.setTextColor(0, 0, 0);
        yPos += 6;
        doc.text(`Najwyzsze podobienstwo: ${similarity}%`, margin + 5, yPos);
      }

      yPos += 12;

      // Tabela wyników TOP 5
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text(`TOP ${Math.min(5, results.results.length)} najbardziej podobnych plikow:`, margin, yPos);
      yPos += 7;

      const tableData = results.results.map((result, idx) => [
        `#${idx + 1}`,
        result.target_filename,
        `${(result.similarity * 100).toFixed(1)}%`,
        `${(result.line_score * 100).toFixed(1)}%`,
        `${(result.ngram_score * 100).toFixed(1)}%`,
        `${(result.winnowing_score * 100).toFixed(1)}%`,
        `${(result.token_ngram_score * 100).toFixed(1)}%`
      ]);

      autoTable(doc, {
        startY: yPos,
        head: [['#', 'Plik', 'Srednia', 'Line', 'N-gram', 'Winnow', 'Token']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [102, 126, 234],
          fontSize: 10,
          fontStyle: 'bold'
        },
        bodyStyles: {
          fontSize: 9
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252]
        },
        margin: { left: margin, right: margin }
      });

      // Footer info
      yPos = doc.lastAutoTable.finalY + 15;

      doc.setFontSize(10);
      doc.setFont(undefined, 'italic');
      doc.setTextColor(100, 100, 100);
      doc.text('Algorytmy: Line Comparison, N-gram Analysis, Winnowing, Token N-gram', margin, yPos);
      yPos += 5;
      doc.text('+ Analiza komentarzy i stringow (dodatkowa info)', margin, yPos);
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.text(
        `Strona ${i} z ${pageCount} | Wygenerowano: ${new Date().toLocaleString('pl-PL')}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    // Save PDF
    const fileName = `Raport_${selectedFile.filename}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  };

  return (
    <div className="modern-card mt-4 fade-in">
      <div className="modern-card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">🔍 Porównanie z bazą danych</h5>
        {onClose && (
          <button className="btn-modern-secondary" style={{padding: '0.5rem 1rem', fontSize: '0.875rem'}} onClick={onClose}>
            ✕ Zamknij
          </button>
        )}
      </div>
      <div className="modern-card-body">
        {selectedFile ? (
          <>
            {error && (
              <div className="modern-alert modern-alert-danger mb-3 fade-in">
                <strong>⚠️ Błąd:</strong> {error}
              </div>
            )}

            {loading && (
              <ModernLoader
                message="Analizowanie kodu źródłowego..."
                showProgress={true}
              />
            )}

            {results && (
              <div className="mt-4" ref={resultsRef}>
                <h5>Wyniki porównania</h5>

                <div className="modern-alert modern-alert-info mb-3 fade-in">
                  <strong>📊 Zakres porównania:</strong> Porównano z <strong>{results.total_compared}</strong> {results.total_compared === 1 ? 'plikiem' : 'plikami'} <strong>{results.source.language}</strong>
                </div>

                {results.results.length === 0 ? (
                  <div className="modern-alert modern-alert-warning fade-in">
                    <strong>⚠️ Brak wyników:</strong> Nie znaleziono innych plików {results.source.language} w bazie do porównania
                  </div>
                ) : (
                  <>
                    {!showAllResults ? (
                      <>
                        <h6 className="mt-3 mb-3" style={{color: 'var(--text-primary)'}}>TOP {Math.min(5, results.results.length)} najbardziej podobnych plików:</h6>
                        <Table responsive hover className="modern-table">
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Plik</th>
                              <th>Podobieństwo</th>
                              <th>Szczegóły</th>
                            </tr>
                          </thead>
                          <tbody>
                            {results.results.slice(0, 5).map((result, idx) => (
                              <AnimatedResult
                                key={result.target_id}
                                result={result}
                                index={idx}
                                onDetailsClick={() => {
                                  setSelectedComparison({
                                    ...result,
                                    source_id: results.source.id,
                                    source_filename: results.source.filename
                                  });
                                  setShowDetailModal(true);
                                }}
                              />
                            ))}
                          </tbody>
                        </Table>
                      </>
                    ) : null}

                    {/* Przycisk "Pokaż wszystkie wyniki" - zawsze widoczny gdy są wyniki */}
                    {results.results.length > 0 && (
                      <div className="text-center mt-3 mb-3">
                        <button
                          className="btn-modern-secondary"
                          onClick={() => setShowAllResults(!showAllResults)}
                          style={{padding: '0.75rem 1.5rem'}}
                        >
                          {showAllResults ? '▲ Pokaż TOP 5' : `▼ Pokaż wszystkie wyniki (${results.results.length})`}
                        </button>
                      </div>
                    )}

                    {/* Pełna lista wyników (rozwijalna) */}
                    {showAllResults && (
                      <div className="mt-4 fade-in">
                        <h6 className="mb-3" style={{color: 'var(--text-primary)'}}>📋 Pełna lista wyników ({results.results.length} plików):</h6>
                        <Table responsive hover className="modern-table">
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Plik docelowy</th>
                              <th>Średnia</th>
                              <th>Porównanie liniowe</th>
                              <th>N-gram</th>
                              <th>Winnowing</th>
                              <th>N-gram tokenowy</th>
                              <th>Akcje</th>
                            </tr>
                          </thead>
                          <tbody>
                            {results.results.map((result, idx) => (
                              <tr key={result.target_id} className="fade-in" style={{animationDelay: `${idx * 0.05}s`}}>
                                <td><strong>#{idx + 1}</strong></td>
                                <td>
                                  <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                                    <span className="language-badge" style={{
                                      backgroundColor: 'var(--primary-color)',
                                      color: 'white',
                                      padding: '2px 8px',
                                      borderRadius: '4px',
                                      fontSize: '0.75rem',
                                      fontWeight: 'bold'
                                    }}>
                                      {result.target_language}
                                    </span>
                                    <span>{result.target_filename}</span>
                                  </div>
                                </td>
                                <td>
                                  <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                                    <span className={`modern-badge modern-badge-${getSimilarityVariant(result.similarity)}`}>
                                      {(result.similarity * 100).toFixed(1)}%
                                    </span>
                                    <div style={{
                                      width: '60px',
                                      height: '6px',
                                      backgroundColor: 'var(--bg-secondary)',
                                      borderRadius: '3px',
                                      overflow: 'hidden'
                                    }}>
                                      <div style={{
                                        width: `${result.similarity * 100}%`,
                                        height: '100%',
                                        backgroundColor: result.similarity >= settings.thresholds.high ? '#ef4444' :
                                                        result.similarity >= settings.thresholds.medium ? '#f59e0b' : '#10b981',
                                        transition: 'width 0.5s ease'
                                      }}></div>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <span className="text-muted">{(result.line_score * 100).toFixed(1)}%</span>
                                </td>
                                <td>
                                  <span className="text-muted">{(result.ngram_score * 100).toFixed(1)}%</span>
                                </td>
                                <td>
                                  <span className="text-muted">{(result.winnowing_score * 100).toFixed(1)}%</span>
                                </td>
                                <td>
                                  <span className="text-muted">{(result.token_ngram_score * 100).toFixed(1)}%</span>
                                </td>
                                <td>
                                  <button
                                    className="btn-modern-primary"
                                    style={{padding: '0.375rem 0.75rem', fontSize: '0.875rem'}}
                                    onClick={() => {
                                      setSelectedComparison({
                                        ...result,
                                        source_id: results.source.id,
                                        source_filename: results.source.filename
                                      });
                                      setShowDetailModal(true);
                                    }}
                                  >
                                    📊 Szczegóły
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    )}

                    {results.results.length > 0 && (
                      <div className={`modern-alert modern-alert-${getSimilarityVariant(results.results[0].similarity)} mt-3 fade-in`}>
                        {results.results[0].similarity >= 0.8 ? (
                          <>
                            <strong>⚠️ Wykryto wysokie podobieństwo!</strong>
                            <div className="mt-2">
                              Plik jest bardzo podobny do <strong>"{results.results[0].target_filename}"</strong>
                              <br />
                              <span className="modern-badge modern-badge-danger mt-2" style={{display: 'inline-block'}}>
                                {(results.results[0].similarity * 100).toFixed(1)}% podobieństwa
                              </span>
                            </div>
                          </>
                        ) : results.results[0].similarity >= 0.5 ? (
                          <>
                            <strong>⚠️ Wykryto średnie podobieństwo</strong>
                            <div className="mt-2">
                              Plik ma pewne podobieństwa do <strong>"{results.results[0].target_filename}"</strong>
                              <br />
                              <span className="modern-badge modern-badge-warning mt-2" style={{display: 'inline-block'}}>
                                {(results.results[0].similarity * 100).toFixed(1)}% podobieństwa
                              </span>
                            </div>
                          </>
                        ) : (
                          <>
                            <strong>✓ Brak podejrzanych podobieństw</strong>
                            <div className="mt-2">
                              Najwyższe podobieństwo:
                              <span className="modern-badge modern-badge-success ms-2">
                                {(results.results[0].similarity * 100).toFixed(1)}%
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </>
                )}

                <div className="text-center mt-3">
                  <button className="btn-modern-primary" onClick={exportToPDF}>
                    📄 Eksportuj do PDF
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="modern-alert modern-alert-warning fade-in">
            <strong>💡 Wskazówka:</strong> Wybierz plik z listy aby porównać go z bazą danych
          </div>
        )}
      </div>

      {/* Modal szczegółowego porównania */}
      <ComparisonDetailModal
        show={showDetailModal}
        onHide={() => setShowDetailModal(false)}
        comparisonData={selectedComparison}
      />
    </div>
  );
}

export default BatchComparison;
