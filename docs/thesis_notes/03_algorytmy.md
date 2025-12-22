# Rozdział 3 - Opis algorytmów i metod

## 3.1 Porównanie linii kodu

### Cel
Podstawowa analiza tekstowa - porównanie kodu linia po linii

### Algorytm
```
1. Normalizacja (usunięcie białych znaków, komentarzy)
2. Porównanie każdej linii pliku 1 z każdą linią pliku 2
3. Zliczenie identycznych linii
4. Obliczenie współczynnika podobieństwa
```

### Złożoność
O(n × m) gdzie n, m to liczby linii

### Implementacja
TODO: Uzupełnić po implementacji

---

## 3.2 N-gramy tekstowe

### Cel
Wykrywanie podobnych fragmentów tekstu niezależnie od drobnych zmian

### Algorytm
TODO: Opisać szczegółowo

### Parametry
- n = rozmiar n-gramu (np. 3, 5)

### Złożoność
TODO: Obliczyć

---

## 3.3 Tokenizacja i normalizacja

### Cel
Przekształcenie kodu na tokeny, normalizacja identyfikatorów

### Proces
1. Parsowanie kodu (Python: tokenize, AST)
2. Identyfikacja tokenów (keywords, identifiers, operators)
3. Normalizacja nazw zmiennych (var1 → VAR, var2 → VAR)
4. Zachowanie struktury

### Przykład
```python
# Przed normalizacją
def calculate_sum(a, b):
    result = a + b
    return result

# Po normalizacji
def FUNC(VAR, VAR):
    VAR = VAR + VAR
    return VAR
```

---

## 3.4 Winnowing Algorithm

### Podstawy teoretyczne
Schleimer, Wilkerson, Aiken (2003)

### Algorytm
TODO: Szczegółowy opis krok po kroku

### Parametry
- k = rozmiar k-gramu
- w = rozmiar okna winnowing

### Pseudokod
```
TODO: Dodać pseudokod
```

---

## 3.5 N-gramy tokenów

### Różnica od n-gramów tekstowych
N-gramy tokenów operują na poziomie składniowym, nie tekstowym

### Algorytm
TODO: Opisać

---

## 3.6 Metryki kodu

### Obliczane metryki
- LOC (Lines of Code)
- SLOC (Source Lines of Code)
- Złożoność cyklomatyczna
- Liczba funkcji/klas
- Średnia długość funkcji
- Styl kodowania

### Zastosowanie
Dodatkowa informacja kontekstowa do analizy podobieństwa

---

## 3.7 Agregacja wyników

### Kombinacja algorytmów
TODO: Opisać jak łączone są wyniki z różnych algorytmów

### Wagi
TODO: Określić wagi dla poszczególnych metod
