# Rozdział 4 - Implementacja systemu

## 4.1 Architektura systemu

### Schemat ogólny
```
┌─────────────────┐         HTTP/JSON        ┌──────────────────┐
│   Frontend      │ ◄──────────────────────► │    Backend       │
│   (React)       │                           │    (Flask)       │
│   Port 3000     │                           │    Port 5000     │
└─────────────────┘                           └──────────────────┘
                                                       │
                                                       ▼
                                              ┌─────────────────┐
                                              │  SQLite DB      │
                                              │  plagiarism.db  │
                                              └─────────────────┘
```

### Warstwa backendowa (Flask)
- Obsługa API REST
- Zarządzanie plikami
- Uruchamianie algorytmów analizy
- Zapis wyników do bazy danych

### Warstwa frontendowa (React)
- Interface użytkownika
- Upload plików
- Wyświetlanie wyników
- Wizualizacje

### Warstwa danych (SQLite)
- Przechowywanie metadanych plików
- Historia porównań
- Wyniki algorytmów

---

## 4.2 Implementacja algorytmu Line Comparator

### 4.2.1 Cel algorytmu
Wykrywanie podobieństw przez porównanie znormalizowanych linii kodu.

### 4.2.2 Proces normalizacji linii

Każda linia kodu przechodzi następujące kroki:
1. Usunięcie komentarzy (`//`, `#`, `/* */`)
2. Usunięcie białych znaków (leading/trailing whitespace)
3. Konwersja do lowercase
4. Usunięcie pustych linii

**Przykład:**
```python
# Przed normalizacją:
def Calculate_Sum(a, b):  # This adds two numbers
    return a + b

# Po normalizacji:
def calculate_sum(a, b):
    return a + b
```

### 4.2.3 Algorytm porównania

1. **Wczytanie plików**
   ```python
   lines1 = read_and_normalize_file(file1_path)
   lines2 = read_and_normalize_file(file2_path)
   ```

2. **Konwersja na zbiory**
   ```python
   set1 = set(lines1)
   set2 = set(lines2)
   ```

3. **Obliczenie podobieństwa Jaccard**
   ```
   similarity = |set1 ∩ set2| / |set1 ∪ set2|
   ```

   Gdzie:
   - `|set1 ∩ set2|` - liczba wspólnych linii
   - `|set1 ∪ set2|` - liczba wszystkich unikalnych linii

### 4.2.4 Złożoność obliczeniowa

- **Normalizacja**: O(n + m) gdzie n, m to liczby linii
- **Tworzenie zbiorów**: O(n + m)
- **Intersection/Union**: O(min(n, m))
- **Całkowita**: O(n + m)

### 4.2.5 Kod implementacji

Lokalizacja: `backend/analyzers/line_comparator.py`

**Główna klasa:**
```python
class LineComparator:
    def normalize_line(self, line: str) -> str
    def read_and_normalize_file(self, file_path: str) -> List[str]
    def compare(self, file1_path: str, file2_path: str) -> Dict
```

**Zwracane dane:**
```python
{
    'similarity': float,           # 0.0 - 1.0
    'matching_lines': int,
    'total_lines_file1': int,
    'total_lines_file2': int,
    'unique_to_file1': int,
    'unique_to_file2': int,
    'details': str
}
```

### 4.2.6 Integracja z API

**Endpoint:** `POST /api/compare`

**Request:**
```json
{
  "source_id": 1,
  "target_id": 2
}
```

**Response:**
```json
{
  "success": true,
  "comparison": {
    "similarity": 0.85,
    "algorithms": [
      {
        "name": "Line Comparison",
        "score": 0.85,
        "execution_time": 0.003,
        "matching_lines": 20,
        "total_lines_file1": 25,
        "total_lines_file2": 23
      }
    ]
  }
}
```

### 4.2.7 Zapis do bazy danych

Wyniki zapisywane w dwóch tabelach:
1. **comparisons** - ogólne porównanie
2. **comparison_results** - wyniki poszczególnych algorytmów

---

## 4.3 Testy algorytmu

### 4.3.1 Pliki testowe

Przygotowano 3 zestawy testowe:

1. **Original** (`tests/sample_code/original/calculator.py`)
   - Oryginalny kod kalkulatora

2. **Plagiarized** (`tests/sample_code/plagiarized/calculator_plagiat.py`)
   - Zmienione nazwy zmiennych
   - Komentarze w innym języku
   - Minimalne zmiany strukturalne
   - **Oczekiwane podobieństwo**: ~80-90%

3. **Legitimate** (`tests/sample_code/legitimate/math_operations.py`)
   - Inna struktura (klasa vs funkcje)
   - Inne nazwy funkcji
   - Podobna funkcjonalność, inna implementacja
   - **Oczekiwane podobieństwo**: ~20-40%

### 4.3.2 Wyniki testów

TODO: Uzupełnić po przeprowadzeniu testów

---

## 4.4 Implementacja algorytmu N-gram Analysis

### 4.4.1 Teoria N-gramów

**N-gram** to ciągła sekwencja n elementów z tekstu. W kontekście wykrywania plagiatu używamy n-gramów znaków.

**Przykład dla n=5:**
```
Tekst: "function add"
5-gramy: "funct", "uncti", "nctio", "ction", "tion ", "ion a", "on ad", "n add"
```

### 4.4.2 Zalety N-gramów

1. **Odporność na zmianę nazw zmiennych**
   - N-gramy zachowują strukturę kodu
   - Wykrywają podobieństwa mimo przemianowania

2. **Wykrywanie skopiowanych fragmentów**
   - Nawet częściowe kopiowanie jest wykrywane
   - Skuteczne dla różnych języków programowania

3. **Niska złożoność**
   - O(n + m) dla tekstów długości n, m
   - Szybkie porównywanie

### 4.4.3 Proces analizy

1. **Normalizacja tekstu**
   ```python
   # Usuń komentarze
   # Usuń nadmiarowe białe znaki
   # Konwertuj na lowercase
   ```

2. **Generowanie N-gramów**
   ```python
   for i in range(len(text) - n + 1):
       ngram = text[i:i + n]
       ngrams.add(ngram)
   ```

3. **Porównanie zbiorów**
   - Jaccard similarity: `|A ∩ B| / |A ∪ B|`
   - Dice coefficient: `2 * |A ∩ B| / (|A| + |B|)`

### 4.4.4 Wybór parametru n

- **n=3**: Wysoka czułość, dużo false positives
- **n=5**: Dobra równowaga (używane domyślnie)
- **n=7**: Niska czułość, mniej false positives

W implementacji używamy **n=5** jako kompromis.

### 4.4.5 Kod implementacji

Lokalizacja: `backend/analyzers/ngram_analyzer.py`

**Główna klasa:**
```python
class NgramAnalyzer:
    def __init__(self, n=5)
    def normalize_text(self, text: str) -> str
    def generate_ngrams(self, text: str, n: int) -> Set[str]
    def compare(self, file1_path: str, file2_path: str) -> Dict
```

**Zwracane dane:**
```python
{
    'similarity': float,           # Jaccard similarity
    'common_ngrams': int,
    'total_ngrams_file1': int,
    'total_ngrams_file2': int,
    'n': int,                      # rozmiar n-gramu
    'dice_coefficient': float,
    'details': str
}
```

### 4.4.6 Różnice między Line Comparator a N-gram

| Aspekt | Line Comparator | N-gram |
|--------|----------------|---------|
| **Jednostka** | Linia kodu | Ciąg n znaków |
| **Odporność** | Wrażliwy na zmiany linii | Odporny na drobne zmiany |
| **Granularność** | Grubsza | Drobniejsza |
| **False Positives** | Mniej | Więcej |
| **Zastosowanie** | Wykrywa identyczne linie | Wykrywa podobne fragmenty |

### 4.4.7 Integracja z systemem

System teraz uruchamia **oba algorytmy równocześnie**:
1. Line Comparison
2. N-gram Analysis (n=5)

Końcowy wynik to **średnia** z obu algorytmów.

---

## 4.5 Kolejne algorytmy (planowane)

- ✅ ~~N-gramy tekstowe~~ - **ZAIMPLEMENTOWANE**
- ⏳ Tokenizacja i normalizacja identyfikatorów
- ⏳ Winnowing (fingerprinting)
- ⏳ N-gramy tokenów
- ⏳ Analiza AST
- ⏳ Metryki kodu

---

*Notatka: Regularnie aktualizować podczas implementacji kolejnych funkcji*
