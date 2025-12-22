# Algorytm Winnowing - Dokumentacja

## 📚 Informacje podstawowe

**Nazwa:** Winnowing Algorithm
**Autorzy:** Saul Schleimer, Daniel S. Wilkerson, Alex Aiken (Stanford University)
**Publikacja:** 2003
**Zastosowanie:** Wykrywanie plagiatu w kodzie źródłowym
**Implementacja:** `backend/analyzers/winnowing.py`

## 🎯 Cel algorytmu

Winnowing to algorytm fingerprinting zaprojektowany do wykrywania podobieństw między dokumentami (w tym kodem źródłowym). Jest używany w systemie MOSS (Measure of Software Similarity), który jest standardem w wykrywaniu plagiatu w uczelniach.

## 🔍 Jak działa?

### Krok 1: Tokenizacja
```
Oryginalny kod:
def add(a, b):
    return a + b

Tokeny:
['def', 'add', '(', 'a', ',', 'b', ')', ':', 'return', 'a', '+', 'b']
```

### Krok 2: Generowanie k-gramów
Z parametrem k=5:
```
Token 0-4:   ['def', 'add', '(', 'a', ',']           → hash₁
Token 1-5:   ['add', '(', 'a', ',', 'b']             → hash₂
Token 2-6:   ['(', 'a', ',', 'b', ')']               → hash₃
...
```

### Krok 3: Sliding Window (wybór fingerprintów)
Z parametrem w=4 (window size):
```
Okno 1: [hash₁, hash₂, hash₃, hash₄]  → wybierz minimum
Okno 2: [hash₂, hash₃, hash₄, hash₅]  → wybierz minimum
Okno 3: [hash₃, hash₄, hash₅, hash₆]  → wybierz minimum
...
```

**Zasada:** W każdym oknie wybierz hash o najmniejszej wartości. Jeśli jest kilka równych, wybierz najbardziej prawy.

### Krok 4: Porównanie
```
Plik A fingerprints: {hash₁, hash₄, hash₇, hash₉, ...}
Plik B fingerprints: {hash₁, hash₃, hash₇, hash₁₀, ...}

Wspólne: {hash₁, hash₇}
Podobieństwo Jaccard: |A ∩ B| / |A ∪ B|
```

## 📊 Parametry

### k (rozmiar k-gramu)
- **Wartość domyślna:** 5
- **Znaczenie:** Liczba tokenów w jednym k-gramie
- **Wpływ:**
  - Większe k → więcej context, mniej false positives
  - Mniejsze k → bardziej czuły na małe podobieństwa

### w (rozmiar okna)
- **Wartość domyślna:** 4
- **Znaczenie:** Liczba k-gramów w oknie sliding window
- **Wpływ:**
  - Większe w → mniej fingerprintów, szybsze
  - Mniejsze w → więcej fingerprintów, dokładniejsze

## 🎓 Gwarancje matematyczne

Winnowing gwarantuje, że:
1. **Wykryje każde skopiowanie o długości ≥ t**, gdzie t = w + k - 1
2. **Minimalizuje liczbę fingerprintów** (efektywność)
3. **Jest odporny na:**
   - Zmianę nazw zmiennych
   - Zmianę białych znaków i formatowania
   - Zmianę komentarzy
   - Przestawianie kolejności funkcji (częściowo)

## 📈 Złożoność

- **Czasowa:** O(n), gdzie n = liczba tokenów
- **Pamięciowa:** O(n)

## 💡 Zalety vs Wady

### ✅ Zalety:
1. Szybki - liniowa złożoność
2. Skuteczny - używany przez Stanford (MOSS)
3. Odporny na proste obfuskacje
4. Gwarantowane wykrywanie duplikacji

### ❌ Wady:
1. Nie wykrywa refaktoryzacji (zmiana struktury)
2. Wymaga tokenizacji (zależność od języka)
3. Hash collision (bardzo rzadkie)

## 🧪 Przykładowe wyniki

### Test 1: Plagiat (zmiana nazw)
```python
# Oryginalny
def add(a, b):
    return a + b

# Plagiat
def sum(x, y):
    return x + y

Winnowing: 85-90% podobieństwa
```

### Test 2: Refaktoryzacja
```python
# Oryginalny
def add(a, b):
    return a + b

# Refaktoryzacja
def add(a, b):
    result = a + b
    return result

Winnowing: 60-70% podobieństwa
```

### Test 3: Różny kod
```python
# Plik A
def add(a, b):
    return a + b

# Plik B
def multiply(a, b):
    return a * b

Winnowing: 20-30% podobieństwa
```

## 📖 Bibliografia

1. **Główny artykuł:**
   Schleimer, S., Wilkerson, D. S., & Aiken, A. (2003).
   "Winnowing: Local algorithms for document fingerprinting."
   *Proceedings of the 2003 ACM SIGMOD International Conference on Management of Data*, 76-85.

2. **MOSS (Measure of Software Similarity):**
   https://theory.stanford.edu/~aiken/moss/

3. **Zastosowania:**
   - Plagiarism detection w uczelniach
   - Code clone detection
   - Copyright infringement detection

## 🔬 Porównanie z innymi algorytmami

| Algorytm | Szybkość | Dokładność | Odporność na obfuskację |
|----------|----------|------------|-------------------------|
| Line Comparison | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ |
| N-gram Text | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Winnowing** | **⭐⭐⭐⭐⭐** | **⭐⭐⭐⭐⭐** | **⭐⭐⭐⭐** |
| AST-based | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

## 🛠️ Implementacja w projekcie

### Pliki:
- **Algorytm:** `backend/analyzers/winnowing.py`
- **Integracja API:** `backend/api/routes.py` (linie 210-230, 343-345)
- **Frontend:** `frontend/src/components/BatchComparison.jsx` (linia 137)

### Użycie:
```python
from analyzers.winnowing import WinnowingAnalyzer

analyzer = WinnowingAnalyzer(k=5, w=4)
result = analyzer.compare('file1.py', 'file2.py')

print(f"Similarity: {result['similarity']:.2%}")
print(f"Fingerprints: {result['common_fingerprints']}")
```

### Wynik:
```json
{
  "similarity": 0.8523,
  "common_fingerprints": 142,
  "total_fingerprints_file1": 187,
  "total_fingerprints_file2": 195,
  "k": 5,
  "w": 4,
  "containment_1_in_2": 0.7593,
  "containment_2_in_1": 0.7282
}
```

## 📝 Notatki do pracy inżynierskiej

### Rozdział: "Algorytmy wykrywania plagiatu"
**Sekcja: "3.3 Algorytm Winnowing"**

**Tematy do opisania:**
1. Historia i kontekst (MOSS, Stanford)
2. Matematyczne podstawy (k-gramy, sliding window)
3. Pseudokod algorytmu
4. Analiza złożoności
5. Gwarancje teoretyczne
6. Implementacja w Pythonie
7. Testy i wyniki
8. Porównanie z innymi metodami

**Wykresy do dodania:**
- Diagram procesu tokenizacji → k-gramy → sliding window
- Wykres porównawczy skuteczności (precision/recall)
- Wykres czasu wykonania vs rozmiar pliku

---

**Ostatnia aktualizacja:** 2025-12-17
**Status:** Zaimplementowany i przetestowany ✅
