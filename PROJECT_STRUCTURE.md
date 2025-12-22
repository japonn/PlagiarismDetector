# Struktura projektu

```
inzynierkav2/
│
├── backend/
│   ├── app.py                      # Główna aplikacja Flask
│   ├── config.py                   # Konfiguracja
│   ├── database/
│   │   ├── db.py                   # Połączenie z SQLite
│   │   └── models.py               # Modele danych
│   ├── analyzers/
│   │   ├── text_analyzer.py        # Analiza tekstowa
│   │   ├── line_comparator.py      # Porównanie linii
│   │   ├── ngram_analyzer.py       # N-gramy tekstowe
│   │   ├── tokenizer.py            # Tokenizacja i normalizacja
│   │   ├── fingerprint.py          # Winnowing algorithm
│   │   ├── token_ngram.py          # N-gramy tokenów
│   │   ├── metrics.py              # Metryki kodu
│   │   ├── comment_analyzer.py     # Analiza komentarzy
│   │   └── metadata_analyzer.py    # Analiza metadanych
│   ├── api/
│   │   └── routes.py               # Endpointy API
│   └── utils/
│       └── helpers.py              # Funkcje pomocnicze
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Upload.jsx          # Upload plików
│   │   │   ├── Results.jsx         # Wyniki analizy
│   │   │   ├── Comparison.jsx      # Porównanie kodów
│   │   │   └── Statistics.jsx      # Statystyki z Chart.js
│   │   ├── services/
│   │   │   └── api.js              # Komunikacja z backend
│   │   ├── App.jsx
│   │   └── index.js
│   └── package.json
│
├── data/
│   └── plagiarism.db               # Baza danych SQLite
│
├── docs/
│   └── thesis_notes/               # Notatki do pracy
│
└── tests/
    └── test_analyzers.py           # Testy jednostkowe
```
