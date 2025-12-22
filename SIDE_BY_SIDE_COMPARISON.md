# Porównanie kodu Side-by-Side - Dokumentacja

**Data implementacji:** 2025-12-17
**Status:** ✅ ZAIMPLEMENTOWANE I DZIAŁA

---

## 📋 Przegląd funkcjonalności

System wykrywania plagiatu został rozszerzony o **porównanie kodu side-by-side** (linia po linii). Po kliknięciu "Zobacz więcej" w wynikach porównania, użytkownik widzi w modalu szczegółowym porównanie kodu obok siebie.

---

## 🎯 Cel funkcjonalności

Umożliwienie użytkownikowi **wizualnej inspekcji** dwóch porównywanych plików kodu:
- Szybkie sprawdzenie czy algorytmy wykryły prawdziwy plagiat
- Porównanie struktury kodu
- Weryfikacja podobieństw wykrytych przez algorytmy
- Pomoc w zrozumieniu **dlaczego** algorytmy dały taki wynik

---

## 💻 Implementacja techniczna

### Backend (Flask API)

#### Nowy endpoint: `/api/get-file-content/<int:file_id>`

**Lokalizacja:** `backend/api/routes.py:477-506`

**Metoda:** GET

**Parametry:**
- `file_id` (int) - ID pliku w bazie danych

**Odpowiedź:**
```json
{
  "success": true,
  "file_id": 27,
  "filename": "Samochod.java",
  "language": "Java",
  "content": "/* kod źródłowy... */",
  "lines": 130
}
```

**Funkcja:**
```python
@api.route('/get-file-content/<int:file_id>', methods=['GET'])
def get_file_content(file_id):
    """
    Zwraca zawartość pliku źródłowego dla porównania side-by-side
    """
    session = db.get_session()
    try:
        submission = session.query(CodeSubmission).filter_by(id=file_id).first()

        if not submission:
            return jsonify({'error': 'Nie znaleziono pliku'}), 404

        # Odczytaj zawartość pliku
        with open(submission.file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        return jsonify({
            'success': True,
            'file_id': file_id,
            'filename': submission.original_filename,
            'language': submission.language,
            'content': content,
            'lines': submission.lines_count
        })

    except Exception as e:
        return jsonify({'error': f'Błąd podczas odczytu pliku: {str(e)}'}), 500

    finally:
        session.close()
```

---

### Frontend (React)

#### 1. Nowy komponent: `CodeComparison.jsx`

**Lokalizacja:** `frontend/src/components/CodeComparison.jsx`

**Props:**
- `sourceId` - ID pliku źródłowego
- `targetId` - ID pliku docelowego
- `sourceFilename` - Nazwa pliku źródłowego
- `targetFilename` - Nazwa pliku docelowego

**Funkcjonalność:**
- Pobiera zawartość obu plików równolegle (`Promise.all`)
- Wyświetla kod w dwóch kolumnach side-by-side
- Numeruje linie (1, 2, 3, ...)
- Pokazuje spinner podczas ładowania
- Obsługuje błędy (np. brak pliku)

**Kod:**
```jsx
const [sourceResponse, targetResponse] = await Promise.all([
  apiService.getFileContent(sourceId),
  apiService.getFileContent(targetId)
]);
```

---

#### 2. CSS: `CodeComparison.css`

**Lokalizacja:** `frontend/src/components/CodeComparison.css`

**Funkcje CSS:**
- `.code-comparison` - kontener główny
- `.code-panel` - panel dla jednego pliku (lewa/prawa strona)
- `.code-header` - nagłówek z nazwą pliku i liczbą linii
- `.code-content` - scrollowalny obszar z kodem (max 500px)
- `.code-line` - jedna linia kodu
- `.line-number` - numer linii (szary background)
- `.line-content` - treść linii kodu

**Responsive:**
- Na desktop: dwie kolumny obok siebie
- Na mobile: kolumny pod sobą (Bootstrap `Col md={6}`)

**Scrollbar styling:**
```css
.code-content::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
```

---

#### 3. Aktualizacja API Service

**Lokalizacja:** `frontend/src/services/api.js:59-63`

**Nowa metoda:**
```javascript
// Get file content for side-by-side comparison
getFileContent: async (fileId) => {
  const response = await api.get(`/get-file-content/${fileId}`);
  return response.data;
}
```

---

#### 4. Integracja z `ComparisonDetailModal`

**Lokalizacja:** `frontend/src/components/ComparisonDetailModal.jsx:189-202`

**Dodano sekcję:**
```jsx
{/* Porównanie kodu linia po linii */}
<Card className="mb-4">
  <Card.Header>
    <strong>Porównanie kodu (Side-by-Side)</strong>
  </Card.Header>
  <Card.Body>
    <CodeComparison
      sourceId={comparisonData.source_id || comparisonData.file_id}
      targetId={comparisonData.target_id}
      sourceFilename={comparisonData.source_filename || 'Plik źródłowy'}
      targetFilename={comparisonData.target_filename}
    />
  </Card.Body>
</Card>
```

**Pozycja w modalu:**
1. Nagłówek (nazwy plików + średnie podobieństwo)
2. Wykresy (Radar + Bar)
3. Accordion ze szczegółami algorytmów
4. **→ Przycisk "Pokaż porównanie kodu (Side-by-Side)" ← TUTAJ**
5. Porównanie kodu Side-by-Side (gdy użytkownik kliknie przycisk)

---

#### 5. Aktualizacja `BatchComparison`

**Lokalizacja:** `frontend/src/components/BatchComparison.jsx:153-156`

**Zmiana:**
Dodano `source_id` do danych przekazywanych do modalu:
```javascript
setSelectedComparison({
  ...result,
  source_id: results.source.id,  // ← NOWE
  source_filename: results.source.filename
});
```

Bez tego `CodeComparison` nie wiedziałby jakiego pliku źródłowego użyć.

---

## 🎨 Wygląd

```
┌────────────────────────────────────────────────────────────────┐
│  Porównanie kodu (Side-by-Side)                                │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  Dom.java (43 linii)           │  Garaz.java (84 linii)       │
│  ─────────────────────────────┼──────────────────────────────│
│  1  /*                         │  1  /*                        │
│  2   * Click nbfs://...        │  2   * Click nbfs://...       │
│  3   */                        │  3   */                       │
│  4  package com.mycompany;     │  4  package com.mycompany;    │
│  5                             │  5                            │
│  6  public class Dom {         │  6  public class Garaz {      │
│  7      private int metraz;    │  7      private int pojemnosc;│
│  8      ...                    │  8      ...                   │
│  ↕ [scrollable]                │  ↕ [scrollable]              │
└────────────────────────────────────────────────────────────────┘
```

**Cechy:**
- Numery linii po lewej (szare tło)
- Kod z zachowaną formatowaniem (`<pre>`)
- Hover effect na linię (tło jaśnieje)
- Scrollbar poziomy i pionowy
- Responsywny design

---

## 🔧 Jak używać

### Krok po kroku:

1. **Prześlij pliki** do systemu (min. 2 pliki tego samego języka)
2. **Wybierz plik** z listy
3. Kliknij **"Porównaj z bazą"**
4. W tabeli wyników kliknij **"Zobacz więcej"** przy wybranym porównaniu
5. **Modal otworzy się** ze szczegółami:
   - Wykresy Chart.js
   - Szczegóły algorytmów (Accordion)
6. **Przewiń w dół** i kliknij przycisk **"Pokaż porównanie kodu (Side-by-Side)"**
7. **Porównanie kodu się załaduje** i pojawi poniżej

### Co zobaczysz:

- **Lewy panel:** Plik źródłowy (ten który wybrałeś do porównania)
- **Prawy panel:** Plik docelowy (znaleziony podobny plik)
- **Numery linii:** Po lewej stronie każdego panelu
- **Scrollbar:** Jeśli pliki są długie (>500px)

---

## ✅ Zalety dla pracy inżynierskiej

### 1. **User Experience** 👥
- Użytkownik może **zobaczyć** dlaczego pliki są podobne
- Nie polega tylko na cyfrach (85%), ale widzi **kod**
- Łatwa weryfikacja false positives
- **Ładowanie na żądanie** - kod ładuje się tylko gdy użytkownik kliknie przycisk (szybsze otwieranie modalu)

### 2. **Praktyczny aspekt** 💼
- Narzędzie staje się **użyteczne** w prawdziwych scenariuszach
- Nie tylko akademicki projekt, ale **funkcjonalny system**
- Może być używany przez nauczycieli/prowadzących laboratoria

### 3. **Profesjonalizm** 🎓
- Pokazuje że myślisz o **całym procesie wykrywania plagiatu**
- Nie tylko algorytmy, ale też **prezentacja wyników**
- Świadczy o zrozumieniu UX/UI

### 4. **Wartość dodana** ⭐
- Stanford MOSS też pokazuje side-by-side comparison
- Zbliża twój projekt do **profesjonalnych narzędzi**
- Wyróżnia pracę na tle innych projektów

---

## 🚀 Możliwe rozszerzenia (opcjonalnie)

### 1. **Highlight różnic** 🎨
```javascript
// Oznaczanie identycznych linii na zielono
if (sourceLines[i] === targetLines[i]) {
  className = 'code-line-identical';
}
```

### 2. **Synchronized scrolling** 🔄
```javascript
// Synchronizacja scrollowania obu paneli
leftPanel.addEventListener('scroll', (e) => {
  rightPanel.scrollTop = e.target.scrollTop;
});
```

### 3. **Highlight wspólnych fragmentów** 🔍
```javascript
// Podświetlanie fragmentów wykrytych przez algorytmy
// (np. wspólnych n-gramów, winnowing fingerprints)
```

---

## 📊 Podsumowanie

### ✅ Co zostało zaimplementowane:

1. **Backend endpoint** `/api/get-file-content/<id>` - zwraca kod źródłowy
2. **React komponent** `CodeComparison` - wyświetla kod side-by-side
3. **CSS styling** - profesjonalny wygląd, scrollbar, hover effects
4. **Integracja z modalem** - płynnie wkomponowane w istniejący UI
5. **Obsługa błędów** - spinner, error messages
6. **Responsywność** - działa na mobile i desktop
7. **Ładowanie na żądanie** - przycisk "Pokaż porównanie kodu" ładuje kod tylko gdy użytkownik kliknie (optymalizacja wydajności)

### 🎯 Status: **GOTOWE I DZIAŁA!**

**Czas implementacji:** ~1.5 godziny
**Efekt:** Znacząco lepsza funkcjonalność i user experience
**Gotowe do pokazania na obronie:** TAK! ✅

---

## 📝 Notatki do pracy inżynierskiej

**Rozdział 4: Implementacja**

Warto wspomnieć:
- Side-by-side comparison jest **standardem** w narzędziach do wykrywania plagiatu (MOSS, JPlag)
- Umożliwia **weryfikację wyników** algorytmów przez człowieka
- Zwiększa **użyteczność** systemu w praktycznych zastosowaniach
- Pokazuje kod źródłowy z **zachowaniem formatowania** i numerów linii

**Rozdział 5: Testy i wyniki**

Możesz użyć side-by-side do:
- Zobrazowania przykładów **true positives** (prawdziwy plagiat)
- Zobrazowania przykładów **false positives** (fałszywy alarm)
- Pokazania **jak** różne algorytmy wykrywają różne typy plagiatu
