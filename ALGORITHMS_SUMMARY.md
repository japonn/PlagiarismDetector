# Podsumowanie algorytmów - System wykrywania plagiatu

**Data:** 2025-12-17
**Status:** KOMPLETNY - gotowy na pracę inżynierską

---

## 🎯 4 Główne algorytmy (wliczone do średniej)

### 1. Line Comparison
**Plik:** `backend/analyzers/line_comparator.py`
**Typ:** Tekstowy, baseline
**Jak działa:** Porównuje znormalizowane linie kodu (usuwa białe znaki, komentarze)

**Zalety:**
- ✅ Bardzo szybki O(n)
- ✅ Prosty do zrozumienia
- ✅ Dobry baseline do porównań

**Wady:**
- ❌ Łatwy do oszukania (zmiana kolejności linii)
- ❌ Nie wykrywa refaktoryzacji

**Zastosowanie:** Wykrywanie prostych plagiatów (copy-paste z drobnymi zmianami)

---

### 2. N-gram Analysis (n=5)
**Plik:** `backend/analyzers/ngram_analyzer.py`
**Typ:** Tekstowy, sekwencyjny
**Jak działa:** Porównuje 5-gramów znaków używając Jaccard similarity

**Zalety:**
- ✅ Odporny na zmianę nazw zmiennych
- ✅ Wykrywa podobne sekwencje
- ✅ Szybki O(n)

**Wady:**
- ❌ Wrażliwy na białe znaki (częściowo)
- ❌ Nie rozumie struktury kodu

**Zastosowanie:** Wykrywanie skopiowanego kodu z drobnymi modyfikacjami

---

### 3. Winnowing (k=5, w=4) ⭐
**Plik:** `backend/analyzers/winnowing.py`
**Typ:** Fingerprinting, strukturalny
**Dokumentacja:** `ALGORITHM_WINNOWING.md`
**Jak działa:** Tworzy fingerprints z k-gramów tokenów używając sliding window

**Zalety:**
- ✅ **Używany w Stanford MOSS** (mocny punkt!)
- ✅ Gwarantuje wykrycie kopiowania ≥ (w+k-1) tokenów
- ✅ Odporny na zmianę nazw, formatowanie
- ✅ Matematyczne gwarancje

**Wady:**
- ❌ Nie wykrywa całkowitej refaktoryzacji
- ❌ Hash collision (bardzo rzadkie)

**Zastosowanie:** **Główny algorytm** - profesjonalne wykrywanie plagiatów

**Bibliografia:**
- Schleimer, S., Wilkerson, D. S., & Aiken, A. (2003). "Winnowing: Local algorithms for document fingerprinting." ACM SIGMOD.

---

### 4. Token N-gram (n=3)
**Plik:** `backend/analyzers/token_ngram.py`
**Typ:** Strukturalny, semantyczny
**Jak działa:** Tokenizuje kod i porównuje 3-gramy tokenów

**Zalety:**
- ✅ Odporny na formatowanie (białe znaki, wcięcia)
- ✅ Wykrywa strukturalne podobieństwa
- ✅ Ignoruje kosmetyczne różnice

**Wady:**
- ❌ Wymaga tokenizacji (zależność od języka)
- ❌ Nie wykrywa zmian logiki

**Zastosowanie:** Wykrywanie skopiowanej struktury kodu (logika, przepływ)

---

## 💬 Algorytm dodatkowy (NIE wliczany do średniej)

### 5. Comment & String Analysis
**Plik:** `backend/analyzers/comment_analyzer.py`
**Typ:** Tekstowy, content-based
**Dokumentacja:** `ALGORITHM_COMMENT.md`
**Jak działa:** Ekstraktuje i porównuje komentarze oraz literały stringowe

**Zalety:**
- ✅ Wykrywa **zapomniane komentarze** (często pomijane przez plagiatora)
- ✅ Wykrywa identyczne komunikaty błędów
- ✅ Szybki O(n)

**Wady:**
- ❌ **Łatwy do oszukania** (wystarczy usunąć komentarze)
- ❌ Nieskuteczny przy zminimalizowanym kodzie

**Rola:** **Dodatkowa informacja** - pomaga wykryć plagiat, ale NIE decyduje o głównym wyniku

---

## 📊 Porównanie algorytmów

| Algorytm | Typ | Szybkość | Odporność | Wkład akademicki |
|----------|-----|----------|-----------|------------------|
| **Line Comparison** | Tekstowy | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐ (baseline) |
| **N-gram (n=5)** | Tekstowy | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ (klasyczny) |
| **Winnowing** | Fingerprint | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ (MOSS!) |
| **Token N-gram** | Strukturalny | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| *Comment & String* | Tekstowy | ⭐⭐⭐⭐⭐ | ⭐ | ⭐⭐ (bonus) |

**Legenda:**
- Szybkość: Czas wykonania
- Odporność: Trudność oszukania algorytmu
- Wkład akademicki: Wartość dla pracy inżynierskiej

---

## 🎯 Strategia wykrywania

System używa **multi-algorithm approach**:

```
Średnia podobieństwa = (Line + N-gram + Winnowing + Token) / 4
```

**Dlaczego to działa?**
- Różne algorytmy wykrywają różne typy plagiatów
- Jeden algorytm można oszukać, ale trudno oszukać wszystkie 4
- Średnia z 4 algorytmów daje zbalansowany wynik

### Przykład:
```
Plik A vs Plik B:
- Line Comparison: 45% (zmieniona kolejność linii)
- N-gram Analysis: 75% (podobne sekwencje)
- Winnowing: 82% (identyczne fingerprints!)
- Token N-gram: 78% (podobna struktura)
→ Średnia: 70% - PODEJRZANY PLAGIAT!

Comment & String: 95% (zapomniane komentarze!)
→ Dodatkowe potwierdzenie plagiatu
```

---

## 💡 Czego NIE implementujemy (i dlaczego)

### ❌ Tokenizacja i normalizacja (tokenizer.py)
**Powód:** Już jest zaimplementowana w Token N-gram i Winnowing
**Status:** Duplikacja funkcjonalności

### ❌ Metryki kodu (metrics.py)
**Powód:**
- 4 algorytmy wystarczają na pracę inżynierską
- Metryki są trudniejsze (wymagają AST parsowania)
- Mogą dawać false positives (dwa proste programy mają podobne metryki)

**Możliwość:** Można wspomnieć w "Dalszych pracach" w pracy inżynierskiej

---

## 📚 Dla pracy inżynierskiej

### Rozdział 3: Algorytmy wykrywania plagiatu

**Sekcja 3.1:** Wprowadzenie do wykrywania plagiatu
**Sekcja 3.2:** Line Comparison (baseline)
**Sekcja 3.3:** N-gram Analysis (klasyczna metoda)
**Sekcja 3.4:** **Winnowing Algorithm** (główny algorytm - szczegółowo!)
**Sekcja 3.5:** Token N-gram (podejście strukturalne)
**Sekcja 3.6:** Comment & String Analysis (algorytm uzupełniający)

### Rozdział 5: Testy i analiza wyników

**5.1:** Metodologia testów
**5.2:** Dataset testowy (opis przypadków)
**5.3:** Wyniki poszczególnych algorytmów (tabele, wykresy)
**5.4:** **Analiza porównawcza** (który algorytm kiedy najlepszy?)
**5.5:** Precision, Recall, F1-score
**5.6:** Testy wydajnościowe

---

## ✅ Podsumowanie

**System jest KOMPLETNY!**

Masz:
- ✅ 4 różnorodne algorytmy główne
- ✅ 1 algorytm dodatkowy (bonus)
- ✅ Winnowing z literatury naukowej (Stanford MOSS)
- ✅ Działający system end-to-end
- ✅ Dokumentację

**Następny krok:** TESTY!
- Przygotuj dataset testowy
- Zmierz precision/recall dla każdego algorytmu
- Porównaj wyniki
- Napisz analizę w pracy

**Gotowy na obronę!** 🎓🚀
