# Narzędzia pomocnicze do pracy inżynierskiej

## 1. Katalog na notatki do pracy
```
docs/thesis_notes/
├── 01_wstep.md              # Wstęp, cel pracy
├── 02_analiza_literaturowa.md   # Przegląd istniejących rozwiązań
├── 03_algorytmy.md          # Opis algorytmów
├── 04_implementacja.md      # Szczegóły implementacji
├── 05_testy.md              # Wyniki testów
├── 06_wnioski.md            # Wnioski
└── screenshots/             # Zrzuty ekranu aplikacji
```

## 2. Automatyczne logowanie decyzji projektowych
Plik: `docs/DECISION_LOG.md`
- Data
- Problem/Pytanie
- Rozważane opcje
- Wybrane rozwiązanie
- Uzasadnienie

## 3. Gromadzenie wyników testów
Plik: `docs/TEST_RESULTS.md`
- Testy algorytmów na różnych próbkach kodu
- Czasy wykonania
- Dokładność wykrywania
- Wykresy z Chart.js (export do obrazów)

## 4. Bibliografia
Plik: `docs/BIBLIOGRAPHY.md`
- Artykuły naukowe
- Dokumentacja użytych technologii
- Linki do źródeł

## 5. Diary programisty
Plik: `docs/DEVELOPMENT_DIARY.md`
- Codzienny/cotygodniowy zapis postępów
- Napotkane problemy i rozwiązania
- Czas poświęcony na poszczególne moduły

## 6. Przykłady kodu do testów
```
tests/sample_code/
├── original/               # Kod oryginalny
├── plagiarized/           # Kod z plagiatem (różne poziomy)
└── legitimate/            # Kod podobny ale legalny
```

## 7. Skrypty pomocnicze

### Automatyczne generowanie statystyk
`scripts/generate_stats.py` - generuje statystyki projektu:
- Liczba linii kodu
- Liczba plików
- Liczba funkcji/klas
- Pokrycie testami

### Export wyników do LaTeX
`scripts/export_to_latex.py` - konwertuje wyniki testów do tabel LaTeX

### Generowanie diagramów
`scripts/generate_diagrams.py` - tworzy diagramy architektury (możesz użyć Graphviz)

## 8. Szablon notatek z implementacji

Dla każdego modułu zapisuj:
```markdown
## [Nazwa modułu]
- **Cel**: Co robi
- **Algorytm**: Jak działa (pseudokod)
- **Złożoność**: O(n), O(n²) etc.
- **Parametry**: Jakie przyjmuje
- **Output**: Co zwraca
- **Przykład użycia**: Kod
- **Testy**: Jak testować
- **Bibliografia**: Źródła
```

## 9. Tracking czasu
Plik: `docs/TIME_TRACKING.md`
```markdown
| Data | Moduł | Godziny | Opis |
|------|-------|---------|------|
| 2025-12-16 | Setup | 2h | Inicjalizacja projektu |
```

## 10. Checklist przed obroną
Plik: `docs/DEFENSE_CHECKLIST.md`
- [ ] Wszystkie funkcjonalności działają
- [ ] Testy jednostkowe przechodzą
- [ ] Dokumentacja kodu
- [ ] Praca napisana
- [ ] Prezentacja przygotowana
- [ ] Demo aplikacji działa
