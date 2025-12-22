# Algorytm Comment & String Analysis - Dokumentacja

## 📚 Informacje podstawowe

**Nazwa:** Comment & String Analysis
**Typ:** Analiza tekstowa / Content-based comparison
**Implementacja:** `backend/analyzers/comment_analyzer.py`

## 🎯 Cel algorytmu

Comment & String Analysis to algorytm wykrywający plagiaty poprzez analizę komentarzy i literałów stringowych w kodzie. Uzupełnia algorytmy strukturalne (tokeny, n-gramy), ponieważ wykrywa elementy często pomijane przy obfuskacji kodu.

## 🔍 Jak działa?

### Krok 1: Ekstrakcja komentarzy
```python
# Oryginalny kod:
# Calculate sum of two numbers
def add(a, b):
    """Adds two numbers together"""
    return a + b  # Simple addition

Ekstrahowane komentarze:
- "calculate sum of two numbers"
- "adds two numbers together"
- "simple addition"
```

### Krok 2: Ekstrakcja stringów
```python
# Oryginalny kod:
def validate(data):
    if not data:
        raise ValueError("Data cannot be empty")
    print("Processing data...")

Ekstrahowane stringi:
- "data cannot be empty"
- "processing data..."
```

### Krok 3: Normalizacja
- Konwersja do małych liter
- Usunięcie nadmiarowych białych znaków
- Filtrowanie krótkich stringów (< 3 znaki)

### Krok 4: Porównanie
```
Plik A komentarze: {"calculate sum", "simple addition", "returns result"}
Plik B komentarze: {"calculate sum", "simple addition", "computes total"}

Jaccard similarity: |A ∩ B| / |A ∪ B| = 2/4 = 0.50
```

## 📊 Obsługiwane formaty

### Komentarze:
- **Python:**
  - `# komentarz jednoliniowy`
  - `"""docstring"""`
  - `'''docstring'''`
- **C/C++/Java/JavaScript:**
  - `// komentarz jednoliniowy`
  - `/* komentarz blokowy */`

### Stringi:
- `"string w podwójnych cudzysłowach"`
- `'string w pojedynczych cudzysłowach'`
- Escape sequences (ignorowane)

## 📈 Metryki

### 1. Comment Similarity (Jaccard)
```
similarity = |komentarze_wspólne| / |komentarze_wszystkie_unikalne|
```

### 2. String Similarity (Jaccard)
```
similarity = |stringi_wspólne| / |stringi_wszystkie_unikalne|
```

### 3. Overall Similarity (średnia ważona)
```
overall = 0.6 * comment_similarity + 0.4 * string_similarity
```
**Wagi:**
- Komentarze: 60% (bardziej unikalne, trudniejsze do przypadkowego dopasowania)
- Stringi: 40% (mogą być generyczne, np. "error", "success")

## 💡 Zalety vs Wady

### ✅ Zalety:
1. **Wykrywa zapomnianych komentarzy** - plagiatora często zapomina je usunąć
2. **Szybki** - O(n) złożoność
3. **Prosty** - łatwa implementacja i zrozumienie
4. **Wykrywa identyczne stringi** - komunikaty błędów, stałe tekstowe
5. **Uzupełnia algorytmy strukturalne** - element który inne algorytmy ignorują

### ❌ Wady:
1. **Łatwy do obejścia** - wystarczy usunąć komentarze
2. **Nieskuteczny przy zminimalizowanym kodzie** - brak komentarzy
3. **Nie wykrywa zmian strukturalnych** - tylko tekst
4. **False positives** - generyczne komentarze jak "TODO" lub "Fix this"

## 🧪 Przykładowe wyniki

### Test 1: Plagiat z komentarzami
```python
# Oryginalny
# Calculate the factorial of n
def factorial(n):
    """Returns n! using recursion"""
    if n <= 1:
        return 1
    return n * factorial(n - 1)

# Plagiat (zmienione nazwy)
# Calculate the factorial of n
def calc_factorial(num):
    """Returns n! using recursion"""
    if num <= 1:
        return 1
    return num * calc_factorial(num - 1)

Comment similarity: 100% (identyczne komentarze!)
String similarity: 100% (identyczny docstring!)
Overall: 100%
```

### Test 2: Plagiat bez komentarzy
```python
# Oryginalny
# Calculate the factorial of n
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

# Plagiat (usunięte komentarze)
def calc_factorial(num):
    if num <= 1:
        return 1
    return num * calc_factorial(num - 1)

Comment similarity: 0% (brak wspólnych komentarzy)
String similarity: 0% (brak stringów)
Overall: 0%
```

### Test 3: Identyczne komunikaty błędów
```python
# Plik A
def validate(data):
    if not data:
        raise ValueError("Data cannot be empty")
    if len(data) < 3:
        raise ValueError("Data too short")

# Plik B
def check_input(input_data):
    if not input_data:
        raise ValueError("Data cannot be empty")
    if len(input_data) < 3:
        raise ValueError("Data too short")

String similarity: 100% (identyczne komunikaty!)
Overall: 40-60% (zależy od komentarzy)
```

## 🔬 Zastosowanie

### Kiedy jest skuteczny?
1. **Początkujący plagiatowie** - często zapominają usunąć komentarze
2. **Skopiowane funkcje** - z oryginalnymi docstringami
3. **Identyczne komunikaty** - error messages, logging strings
4. **Kod z komentarzami** - szczególnie akademicki kod

### Kiedy nie działa?
1. **Profesjonalni plagiatowie** - usuwają wszystkie komentarze
2. **Zminimalizowany kod** - brak komentarzy z definicji
3. **Generyczny kod** - komentarze typu "TODO", "Fix"
4. **Różne języki** - tłumaczone komentarze

## 🛠️ Implementacja w projekcie

### Pliki:
- **Algorytm:** `backend/analyzers/comment_analyzer.py`
- **Integracja API:** `backend/api/routes.py` (linie 256-276, 399-401)
- **Frontend:** `frontend/src/components/BatchComparison.jsx` (linia 139)

### Użycie:
```python
from analyzers.comment_analyzer import CommentAnalyzer

analyzer = CommentAnalyzer()
result = analyzer.compare('file1.py', 'file2.py')

print(f"Overall similarity: {result['similarity']:.2%}")
print(f"Comment similarity: {result['comment_similarity']:.2%}")
print(f"String similarity: {result['string_similarity']:.2%}")
print(f"Common comments: {result['common_comments']}")
print(f"Common strings: {result['common_strings']}")
```

### Wynik:
```json
{
  "similarity": 0.7853,
  "comment_similarity": 0.8500,
  "string_similarity": 0.7200,
  "common_comments": 17,
  "common_strings": 12,
  "total_comments_file1": 21,
  "total_comments_file2": 19,
  "total_strings_file1": 15,
  "total_strings_file2": 18,
  "details": "..."
}
```

## 🎓 Współpraca z innymi algorytmami

Comment & String Analysis **uzupełnia** inne algorytmy:

| Algorytm | Co wykrywa | Comment & String uzupełnienie |
|----------|------------|-------------------------------|
| Line Comparison | Identyczne linie | ✓ Komentarze w liniach |
| N-gram Text | Sekwencje znaków | ✓ Semantyka komentarzy |
| Winnowing | Fingerprints tokenów | ✓ Teksty pomijane przez tokeny |
| Token N-gram | Struktura kodu | ✓ Semantyka, nie struktura |

### Przykład synergii:
```python
# Plik A
def add(a, b):
    # Add two numbers
    return a + b

# Plik B
def sum_values(x, y):
    # Add two numbers
    return x + y

Line Comparison: 25% (różne nazwy funkcji)
Token N-gram: 60% (podobna struktura)
Comment Analysis: 100% (identyczny komentarz!)
→ Średnia: 61% (wykryty plagiat!)
```

Bez Comment Analysis średnia byłaby tylko 42% - możliwy false negative!

## 📝 Notatki do pracy inżynierskiej

### Rozdział: "Algorytmy wykrywania plagiatu"
**Sekcja: "3.5 Comment & String Analysis"**

**Tematy do opisania:**
1. Motywacja - dlaczego komentarze są ważne
2. Ekstrakcja tekstu z kodu (regex)
3. Normalizacja i czyszczenie danych
4. Jaccard similarity
5. Średnia ważona (60/40)
6. Implementacja w Pythonie
7. Testy i wyniki
8. Porównanie skuteczności z/bez tego algorytmu

**Wykresy do dodania:**
- Diagram procesu ekstrakcji (kod → komentarze → normalizacja → porównanie)
- Wykres skuteczności: z komentarzami vs bez komentarzy
- Confusion matrix: wykrywanie plagiatów z/bez Comment Analysis

**Eksperyment:**
Przetestuj na 100 parach plików:
- 50 par z plagiatem
- 50 par bez plagiatu
- Porównaj wyniki systemu **z** i **bez** Comment Analysis
- Pokaż że Comment Analysis **poprawia precision/recall**

---

**Ostatnia aktualizacja:** 2025-12-17
**Status:** Zaimplementowany i zintegrowany ✅
