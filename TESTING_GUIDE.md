# Przewodnik testowania - Line Comparator

## ✅ Pierwszy algorytm DZIAŁA!

System posiada zaimplementowany algorytm **Line Comparator** który wykrywa podobieństwa poprzez porównanie znormalizowanych linii kodu.

---

## 🚀 Jak przetestować

### Krok 1: Upewnij się że aplikacja działa

**Terminal 1 - Backend:**
```bash
cd backend
python app.py
```
Powinno pokazać: `[START] Plagiarism Detection API`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```
Powinno otworzyć przeglądarkę na http://localhost:3000

### Krok 2: Prześlij pliki testowe

Przygotowano 3 pliki testowe w `tests/sample_code/`:

1. **Oryginalny kod:** `tests/sample_code/original/calculator.py`
2. **Plagiat (~85% podobny):** `tests/sample_code/plagiarized/calculator_plagiat.py`
3. **Legalny kod (~30% podobny):** `tests/sample_code/legitimate/math_operations.py`

**W aplikacji:**
1. Kliknij "Choose File"
2. Wybierz `calculator.py`
3. Kliknij "Prześlij plik"
4. Powtórz dla `calculator_plagiat.py`

### Krok 3: Porównaj pliki

1. Zaznacz checkbox przy **calculator.py**
2. Zaznacz checkbox przy **calculator_plagiat.py**
3. Kliknij przycisk **"Porównaj wybrane (2/2)"**
4. W sekcji "Porównanie plików" kliknij **"Rozpocznij analizę"**

### Krok 4: Zobacz wyniki

Zobaczysz:
- **Ogólne podobieństwo**: ~85% (pasek postępu czerwony/żółty)
- **Algorytm Line Comparison**:
  - Score: ~0.85 (85%)
  - Matching lines: liczba wspólnych linii
  - Total lines: liczba linii w każdym pliku
  - Execution time: czas wykonania w sekundach

---

## 📊 Oczekiwane wyniki

### Test 1: calculator.py vs calculator_plagiat.py
- **Oczekiwane podobieństwo**: 80-90%
- **Powód**: Ten sam kod, tylko zmienione:
  - Nazwy zmiennych (a,b → x,y)
  - Komentarze (angielski → polski)
  - Drobne różnice w formatowaniu

### Test 2: calculator.py vs math_operations.py
- **Oczekiwane podobieństwo**: 20-40%
- **Powód**: Różna implementacja:
  - Funkcje vs Klasa
  - Różne nazwy metod
  - Inna struktura kodu

### Test 3: calculator_plagiat.py vs math_operations.py
- **Oczekiwane podobieństwo**: 20-40%
- **Powód**: Różne implementacje mimo podobnej funkcjonalności

---

## 🔍 Co robi algorytm Line Comparator?

1. **Normalizuje każdą linię:**
   - Usuwa komentarze (`//`, `#`, `/* */`)
   - Usuwa białe znaki
   - Konwertuje na lowercase
   - Usuwa puste linie

2. **Porównuje:**
   - Tworzy zbiory unikalnych linii
   - Oblicza Jaccard similarity: `wspólne / (plik1 ∪ plik2)`

3. **Zwraca:**
   - Współczynnik podobieństwa (0.0 - 1.0)
   - Liczba wspólnych linii
   - Liczba unikalnych linii w każdym pliku

---

## 🗃️ Co jest zapisywane w bazie danych?

### Tabela `comparisons`
- ID porównania
- Source file ID
- Target file ID
- Średni wynik podobieństwa
- Data porównania

### Tabela `comparison_results`
- ID wyniku
- ID porównania (foreign key)
- Nazwa algorytmu ("Line Comparison")
- Wynik podobieństwa
- Czas wykonania
- Szczegóły (JSON)

---

## 💡 Wskazówki

### Dobre przypadki testowe:

**Wysoki plagiat (>80%):**
- Ten sam kod z drobnymi zmianami
- Zmienione nazwy zmiennych
- Zmienione komentarze
- Przestawiona kolejność linii (w małym stopniu)

**Średni plagiat (50-80%):**
- Częściowo przepisany kod
- Niektóre funkcje identyczne
- Dodane/usunięte fragmenty

**Niski plagiat (<50%):**
- Różna implementacja
- Podobna funkcjonalność, inny kod
- Różne struktury danych

### Testowanie z własnymi plikami:

1. Przygotuj 2 pliki w jednym z języków:
   - Python (.py)
   - JavaScript (.js, .jsx)
   - Java (.java)
   - C/C++ (.c, .cpp)
   - TypeScript (.ts, .tsx)

2. Prześlij przez UI

3. Porównaj i sprawdź wyniki

---

## ❓ Rozwiązywanie problemów

### "API niedostępne"
- Sprawdź czy backend działa (terminal 1)
- Upewnij się że działa na porcie 5000

### "Błąd podczas porównywania"
- Sprawdź czy pliki istnieją w `data/uploads/`
- Zobacz logi backendu w terminalu
- Sprawdź czy pliki mają odpowiednie kodowanie (UTF-8)

### Wyniki wydają się dziwne
- Algorytm porównuje ZNORMALIZOWANE linie
- Komentarze są ignorowane
- Białe znaki są ignorowane
- Case insensitive (małe/wielkie litery nie mają znaczenia)

---

## 📈 Następne kroki

Po przetestowaniu Line Comparator, można:
1. Dodać kolejne algorytmy (N-gramy, Winnowing)
2. Porównać skuteczność algorytmów
3. Stworzyć więcej przypadków testowych
4. Dodać wizualizacje wyników
5. Eksportować wyniki do raportu

---

**Powodzenia w testowaniu!** 🚀
