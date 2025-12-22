# Podsumowanie zaimplementowanych algorytmów

## 🎯 Status: 2/7 algorytmów gotowych

---

## ✅ Algorytm 1: Line Comparison

### Opis
Porównuje pliki linia po linii po normalizacji.

### Jak działa
1. Usuwa komentarze i białe znaki
2. Konwertuje na lowercase
3. Porównuje unikalne linie
4. Oblicza Jaccard similarity

### Zalety
- Szybki (O(n+m))
- Wykrywa identyczne linie
- Niski poziom false positives

### Wady
- Wrażliwy na przestawienie linii
- Nie wykrywa drobnych modyfikacji

### Parametry
Brak - działa out-of-the-box

### Typowe wyniki
- Identyczny kod: ~95-100%
- Plagiat z drobnymi zmianami: ~70-90%
- Różny kod o podobnej funkcjonalności: ~20-40%

---

## ✅ Algorytm 2: N-gram Analysis

### Opis
Porównuje pliki na podstawie n-gramów (ciągów 5 znaków).

### Jak działa
1. Normalizuje tekst (usuwa komentarze, whitespace)
2. Dzieli na 5-gramy: "funct", "uncti", "nctio", etc.
3. Tworzy zbiory n-gramów
4. Oblicza Jaccard similarity i Dice coefficient

### Zalety
- Odporny na zmianę nazw zmiennych
- Wykrywa częściowe kopiowanie
- Skuteczny dla różnych języków

### Wady
- Więcej false positives niż Line Comparison
- Wrażliwy na długość n

### Parametry
- **n=5** (domyślnie) - dobra równowaga

### Typowe wyniki
- Identyczny kod: ~90-100%
- Plagiat z drobnymi zmianami: ~80-95%
- Różny kod o podobnej funkcjonalności: ~30-50%

---

## 📊 Porównanie algorytmów

| Cecha | Line Comparison | N-gram (n=5) |
|-------|----------------|--------------|
| **Jednostka analizy** | Linia kodu | 5 znaków |
| **Złożoność** | O(n+m) | O(n+m) |
| **Czułość** | Niska | Wysoka |
| **False positives** | Mało | Więcej |
| **Odporność na zmiany** | Niska | Wysoka |
| **Szybkość** | Bardzo szybki | Szybki |

---

## 🎯 Jak system łączy wyniki

System uruchamia **oba algorytmy równocześnie** i zwraca:

1. **Wynik dla każdego algorytmu osobno**
2. **Średnią z obu algorytmów**

Przykład:
```
Line Comparison: 85%
N-gram Analysis: 92%
-------------------
Średnia: 88.5%
```

---

## ⏳ Algorytmy do zaimplementowania (5/7)

3. **Tokenizacja i normalizacja identyfikatorów**
   - Analiza na poziomie tokenów (keywords, operators, identifiers)
   - Normalizacja nazw zmiennych

4. **Winnowing (Fingerprinting)**
   - Algorytm z Stanford (Schleimer et al.)
   - Wykrywanie kluczowych fragmentów kodu

5. **N-gramy tokenów**
   - Podobne do N-gram, ale na tokenach zamiast znakach
   - Wyższa dokładność

6. **Analiza AST (Abstract Syntax Tree)**
   - Porównanie struktur składniowych
   - Najodporniejszy na obfuskację

7. **Metryki kodu**
   - Złożoność cyklomatyczna
   - Liczba funkcji/klas
   - Statystyki stylu

---

## 📈 Postęp implementacji

```
████████████████░░░░░░░░░░░░░░░░  28% (2/7 algorytmów)
```

### Ukończone:
- ✅ Line Comparison
- ✅ N-gram Analysis

### W trakcie:
- ⏳ Brak

### Do zrobienia:
- ⏳ Tokenizacja
- ⏳ Winnowing
- ⏳ N-gramy tokenów
- ⏳ AST
- ⏳ Metryki kodu

---

## 🚀 Następny krok

**Polecany kolejny algorytm: Tokenizacja**
- Średnia trudność
- Znacząco poprawi wykrywanie
- Dobry balans między złożonością a skutecznością

Albo:

**Metryki kodu** (łatwiejszy)
- Proste do implementacji
- Doda wartość analityczną
- Szybko do zrobienia

---

*Ostatnia aktualizacja: 2025-12-16*
