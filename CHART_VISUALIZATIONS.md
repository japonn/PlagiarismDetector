# Wizualizacje Chart.js - Dokumentacja

**Data implementacji:** 2025-12-17
**Status:** ✅ ZAIMPLEMENTOWANE

---

## 📊 Przegląd funkcjonalności

System wykrywania plagiatu został wzbogacony o **szczegółowe wizualizacje** używające biblioteki Chart.js. Po kliknięciu "Zobacz więcej" przy każdym porównaniu, użytkownik otrzymuje profesjonalny modal z wykresami i szczegółowymi informacjami.

---

## 🎨 Komponenty wizualizacji

### 1. Modal szczegółowego porównania
**Komponent:** `frontend/src/components/ComparisonDetailModal.jsx`

**Zawartość:**
- Nagłówek z nazwami plików
- Badge ze średnim podobieństwem (kolorowany: zielony/żółty/czerwony)
- Dwa wykresy Chart.js
- Accordion ze szczegółami 5 algorytmów

---

### 2. Wykres radarowy (Radar Chart) 📡

**Cel:** Wizualizacja profilu podobieństwa dla wszystkich algorytmów

**Dane:**
```javascript
{
  labels: ['Line Comparison', 'N-gram Analysis', 'Winnowing', 'Token N-gram', 'Comments'],
  data: [85%, 92%, 78%, 88%, 95%]
}
```

**Wygląd:**
```
       Line (85%)
          /\
         /  \
        /    \
Comments     N-gram
  (95%)       (92%)
    \          /
     \        /
      \      /
     Token  Winnowing
     (88%)   (78%)
```

**Zalety:**
- Łatwe porównanie wszystkich algorytmów na jeden rzut oka
- Widać "profil" podobieństwa
- Profesjonalny wygląd

**Konfiguracja:**
- Skala: 0-100%
- Kolor: Niebieski (rgb(54, 162, 235))
- Wypełnienie: 20% przezroczystości

---

### 3. Wykres słupkowy poziomy (Horizontal Bar Chart) 📊

**Cel:** Porównanie procentowego wyniku każdego algorytmu

**Dane:**
```javascript
{
  labels: ['Line', 'N-gram', 'Winnowing', 'Token', 'Comments'],
  data: [85%, 92%, 78%, 88%, 95%]
}
```

**Wygląd:**
```
Line        ████████████████░░░░ 85%
N-gram      ██████████████████░░ 92%
Winnowing   ███████████████░░░░░ 78%
Token       █████████████████░░░ 88%
Comments    ████████████████████ 95%
```

**Zalety:**
- Łatwe porównanie wartości liczbowych
- Każdy algorytm ma swój kolor
- Przejrzyste dla użytkownika

**Kolory:**
- Line: Różowy (rgba(255, 99, 132))
- N-gram: Niebieski (rgba(54, 162, 235))
- Winnowing: Żółty (rgba(255, 206, 86))
- Token: Turkusowy (rgba(75, 192, 192))
- Comments: Fioletowy (rgba(153, 102, 255))

---

### 4. Accordion ze szczegółami algorytmów 📖

**Cel:** Szczegółowe informacje o każdym algorytmie

**Zawartość dla każdego algorytmu:**

#### Line Comparison
```
- Opis: Porównanie znormalizowanych linii kodu
- Podobieństwo: 85.23%
- Matching lines: 42/50
- Total lines (file 1): 50
- Total lines (file 2): 47
- Czas wykonania: 0.003s
```

#### N-gram Analysis
```
- Opis: Porównanie 5-gramów tekstowych
- Podobieństwo Jaccard: 92.15%
- Common n-grams: 187
- N-grams (file 1): 203
- N-grams (file 2): 198
- Czas wykonania: 0.012s
```

#### Winnowing
```
- Opis: Fingerprinting używany w Stanford MOSS
- Podobieństwo: 78.45%
- Common fingerprints: 142
- Fingerprints (file 1): 187
- Fingerprints (file 2): 195
- Czas wykonania: 0.015s
```

#### Token N-gram
```
- Opis: Porównanie 3-gramów tokenów kodu
- Podobieństwo: 88.32%
- Common token n-grams: 156
- Tokens (file 1): 234
- Tokens (file 2): 241
- Czas wykonania: 0.010s
```

#### Comment & String Analysis
```
- Opis: Wykrywa zapomniane komentarze i stringi
- Podobieństwo: 95.12%
- Common comments: 17
- Common strings: 12
- Comments (file 1): 21
- Comments (file 2): 19
- Czas wykonania: 0.005s
⚠️ NIE wlicza się do średniej podobieństwa
```

---

## 🎯 Użycie

### Jak otworzyć szczegóły?

1. Prześlij pliki do systemu
2. Wybierz plik i kliknij "Porównaj z bazą"
3. W tabeli wyników kliknij **"Zobacz więcej"**
4. Otworzy się modal ze szczegółami

### Co zobaczysz?

```
┌─────────────────────────────────────────┐
│  Szczegółowe porównanie                 │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                         │
│  [calculator.py] vs [calculator_plagiat]│
│           Podobieństwo: 85.3%           │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                         │
│  [Wykres radarowy]  [Wykres słupkowy]  │
│                                         │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                         │
│  Szczegóły algorytmów:                  │
│  ▼ 1. Line Comparison (85%)             │
│     - Matching lines: 42/50             │
│     - Execution time: 0.003s            │
│  ▶ 2. N-gram Analysis (92%)             │
│  ▶ 3. Winnowing (78%)                   │
│  ▶ 4. Token N-gram (88%)                │
│  ▶ 5. Comments (95%)                    │
└─────────────────────────────────────────┘
```

---

## 💻 Implementacja techniczna

### Biblioteki użyte:
```json
{
  "chart.js": "^4.5.1",
  "react-chartjs-2": "^5.3.1"
}
```

### Komponenty Chart.js:
- `Radar` - wykres radarowy
- `Bar` - wykres słupkowy
- `RadialLinearScale` - skala radialna
- `CategoryScale` - skala kategorii
- `LinearScale` - skala liniowa
- `BarElement`, `PointElement`, `LineElement` - elementy wizualne

### Struktura plików:
```
frontend/src/components/
├── ComparisonDetailModal.jsx  ← NOWY! Modal ze szczegółami
└── BatchComparison.jsx        ← Zaktualizowany (dodano modal)
```

---

## 📝 Korzyści dla pracy inżynierskiej

### 1. Profesjonalizm 🎓
- Wykresy Chart.js wyglądają profesjonalnie
- System wydaje się bardziej zaawansowany
- Lepsze wrażenie na prezentacji/obronie

### 2. User Experience ✨
- Użytkownik widzi szczegóły "na żądanie"
- Nie przytłacza informacjami od razu
- Intuicyjny interfejs (klik → szczegóły)

### 3. Wartość akademicka 📊
- Pokazuje że rozumiesz wizualizację danych
- Umiejętność integracji bibliotek zewnętrznych
- Myślenie o doświadczeniu użytkownika

### 4. Łatwość analizy 🔍
- Wykres radarowy: porównanie profilu algorytmów
- Wykres słupkowy: konkretne wartości procentowe
- Accordion: szczegóły techniczne dla zainteresowanych

---

## 🎨 Możliwe rozszerzenia (opcjonalnie)

### 1. Eksport wykresu do PNG
```javascript
const downloadChart = () => {
  const canvas = radarChartRef.current;
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = 'comparison_chart.png';
  link.href = url;
  link.click();
};
```

### 2. Doughnut Chart - rozkład podobieństwa
```
     Line (25%)
   /          \
N-gram (30%)  Token (23%)
   \          /
   Winnowing (22%)
```

### 3. Timeline - historia porównań
```
Wykres liniowy pokazujący:
- Oś X: Data porównania
- Oś Y: Podobieństwo %
- Linia: Trend podobieństwa w czasie
```

---

## ✅ Status implementacji

- [x] Instalacja Chart.js i react-chartjs-2
- [x] Komponent ComparisonDetailModal
- [x] Wykres radarowy (5 algorytmów)
- [x] Wykres słupkowy poziomy
- [x] Accordion ze szczegółami algorytmów
- [x] Integracja z BatchComparison
- [x] Kolorowanie wyników (zielony/żółty/czerwony)
- [x] Responsywny design (działa na mobile)
- [ ] Eksport wykresu do PNG (opcjonalnie)
- [ ] Dashboard ze statystykami (opcjonalnie)
- [ ] Historia porównań (opcjonalnie)

---

## 🚀 Podsumowanie

**Wizualizacje Chart.js zostały pomyślnie zaimplementowane!**

System teraz oferuje:
- ✅ Profesjonalne wykresy
- ✅ Szczegółowe informacje o algorytmach
- ✅ Intuicyjny interfejs
- ✅ Wow effect na prezentacji! 🎉

**Czas implementacji:** ~2 godziny
**Efekt:** Znacznie lepsze wrażenie wizualne i użytkowe

**Gotowe do pokazania na obronie!** 🎓
