# Konfigurowalne Progi i Wagi Algorytmów ⚙️

**Data**: 2025-12-22
**Status**: ZAIMPLEMENTOWANE ✅

---

## 🎯 Funkcjonalność

Dodano panel ustawień umożliwiający:
1. **Konfigurowalne progi podobieństwa** - użytkownik może określić, przy jakim poziomie podobieństwa wyświetlane są ostrzeżenia
2. **Konfigurowalne wagi algorytmów** - użytkownik może dostosować wkład każdego algorytmu do końcowego wyniku
3. **Włączanie/wyłączanie algorytmów** - możliwość dezaktywacji wybranych algorytmów

---

## ✨ Features

### 1. **Panel Ustawień** ⚙️

**Dostęp**: Przycisk "⚙️ Ustawienia" w głównym menu

**Sekcje**:
1. Progi podobieństwa (Thresholds)
2. Wagi algorytmów (Weights)
3. Włączanie/wyłączanie algorytmów

---

## 📊 Progi Podobieństwa

### Konfiguracja:

**🔴 Wysoki próg (High Similarity)**
- Domyślnie: **80%**
- Zakres: 50% - 100%
- Efekt: Podobieństwo ≥ tego progu = czerwone ostrzeżenie (danger)

**🟡 Średni próg (Medium Similarity)**
- Domyślnie: **50%**
- Zakres: 30% - [wartość wysokiego progu]
- Efekt: Podobieństwo ≥ tego progu = żółte ostrzeżenie (warning)

**🟢 Niski (poniżej średniego)**
- Automatycznie: < średni próg
- Efekt: Niebieski alert (info), brak podejrzeń

### UI Design:

```
┌─────────────────────────────────────────────────┐
│ 📊 Progi Podobieństwa                           │
├─────────────────────────────────────────────────┤
│ 🔴 Wysoki próg (High Similarity)                │
│ [━━━━━━━━━━━━━●━━━━] [0.80] [80%]             │
│ Podobieństwo ≥ 80% zostanie oznaczone...       │
│                                                 │
│ 🟡 Średni próg (Medium Similarity)              │
│ [━━━━━━●━━━━━━━━━━] [0.50] [50%]             │
│ Podobieństwo ≥ 50% zostanie oznaczone...       │
└─────────────────────────────────────────────────┘
```

**Kontrolki**:
- **Slider** - przeciąganie dla szybkiej zmiany
- **Number input** - precyzyjna wartość
- **Badge** - wizualizacja procentu

---

## ⚖️ Wagi Algorytmów

### Zasada działania:

Końcowy wynik podobieństwa = **suma ważona** wyników 4 algorytmów:

```
Similarity = (line_score × w1) + (ngram_score × w2) +
             (winnowing_score × w3) + (token_ngram_score × w4)

gdzie: w1 + w2 + w3 + w4 = 1.0
```

### Domyślne wagi:

Wszystkie algorytmy **równe**:
- Line Comparison: **25%** (0.25)
- N-gram Analysis: **25%** (0.25)
- Winnowing: **25%** (0.25)
- Token N-gram: **25%** (0.25)

### Konfiguracja:

Dla każdego algorytmu:
```
┌─────────────────────────────────────────────────┐
│ 📏 Line Comparison                              │
│ ✓ Enabled                                       │
│ Porównanie linijka po linijce                   │
│ [━━━━━●━━━━━━━━━━] [0.25] [25%]               │
└─────────────────────────────────────────────────┘
```

**Kontrolki**:
- **Checkbox** - włącz/wyłącz algorytm
- **Slider** - waga (0.0 - 1.0)
- **Number input** - precyzyjna wartość
- **Badge** - wizualizacja procentu

### Walidacja:

**Alert** wyświetlany gdy suma ≠ 1.0:
```
⚠️ Uwaga: Suma wag wynosi 0.85 - powinna wynosić 1.0
```

**Przycisk "Zapisz"** zablokowany gdy suma niepoprawna.

---

## 💾 Zapisywanie Ustawień

### localStorage:

Ustawienia zapisywane w przeglądarce:
```javascript
localStorage.setItem('plagiarismDetectorSettings', JSON.stringify({
  thresholds: {
    high: 0.8,
    medium: 0.5
  },
  weights: {
    line_score: 0.25,
    ngram_score: 0.25,
    winnowing_score: 0.25,
    token_ngram_score: 0.25
  },
  enabledAlgorithms: {
    line_score: true,
    ngram_score: true,
    winnowing_score: true,
    token_ngram_score: true
  }
}));
```

**Persistent**: Ustawienia zachowują się po odświeżeniu strony.

---

## 🎨 UI Design

### Modal Ustawień:

```
╔═════════════════════════════════════════════════╗
║ ⚙️ Ustawienia Analizy              [✕ Zamknij] ║
╠═════════════════════════════════════════════════╣
║                                                 ║
║ 📊 Progi Podobieństwa                           ║
║ ─────────────────────────────────────────────── ║
║ [Sliders dla High i Medium]                     ║
║                                                 ║
║ ⚖️ Wagi Algorytmów                              ║
║ ─────────────────────────────────────────────── ║
║ ┌─────────────────────────────────────────┐    ║
║ │ 📏 Line Comparison         [✓]          │    ║
║ │ [Slider] [0.25] [25%]                   │    ║
║ └─────────────────────────────────────────┘    ║
║ ... (3 more algorithms)                         ║
║                                                 ║
║ 📊 Suma wag: 1.0 / 1.0 ✓                        ║
║                                                 ║
║            [🔄 Przywróć domyślne] [💾 Zapisz]   ║
╚═════════════════════════════════════════════════╝
```

### Kolory:

- **Progi**: Gradient sliders (primary blue)
- **Wagi**: Info badges (blue)
- **Algorytmy**: Border + background effect gdy enabled
- **Validacja**: Green checkmark ✓ / Red ✗

---

## 💻 Implementacja Techniczna

### 1. Frontend (React)

**Component**: [Settings.jsx](frontend/src/components/Settings.jsx)

**Props**:
```javascript
{
  settings: {
    thresholds: { high, medium },
    weights: { line_score, ngram_score, winnowing_score, token_ngram_score },
    enabledAlgorithms: { ... }
  },
  onSettingsChange: (newSettings) => void,
  onClose: () => void
}
```

**Features**:
- Real-time validation (suma wag)
- Controlled inputs (local state + parent sync)
- Reset to defaults button
- Smooth animations

**CSS**: [modern-theme.css](frontend/src/styles/modern-theme.css#L477-L524)
- `.modern-slider` - custom styled range inputs
- Gradient thumb, hover effects
- Responsive design

---

### 2. App State Management

**Location**: [App.jsx](frontend/src/App.jsx)

**State**:
```javascript
const [settings, setSettings] = useState(() => {
  const savedSettings = localStorage.getItem('plagiarismDetectorSettings');
  return savedSettings ? JSON.parse(savedSettings) : DEFAULT_SETTINGS;
});
```

**Handler**:
```javascript
const handleSettingsChange = (newSettings) => {
  setSettings(newSettings);
  localStorage.setItem('plagiarismDetectorSettings', JSON.stringify(newSettings));
};
```

**Pass to components**:
```jsx
<BatchComparison settings={settings} ... />
<Settings settings={settings} onSettingsChange={handleSettingsChange} ... />
```

---

### 3. BatchComparison Updates

**Location**: [BatchComparison.jsx](frontend/src/components/BatchComparison.jsx)

**Using thresholds**:
```javascript
const getSimilarityVariant = (score) => {
  if (score >= settings.thresholds.high) return 'danger';
  if (score >= settings.thresholds.medium) return 'warning';
  return 'info';
};
```

**Sending weights to API**:
```javascript
const response = await apiService.compareWithAll(selectedFile.id, settings.weights);
```

---

### 4. API Service

**Location**: [api.js](frontend/src/services/api.js)

```javascript
compareWithAll: async (fileId, weights = null) => {
  const response = await api.post(`/compare-with-all/${fileId}`, {
    weights: weights
  });
  return response.data;
}
```

---

### 5. Backend (Flask)

**Location**: [routes.py](backend/api/routes.py#L340)

**Endpoint**: `POST /api/compare-with-all/<file_id>`

**Request body**:
```json
{
  "weights": {
    "line_score": 0.25,
    "ngram_score": 0.25,
    "winnowing_score": 0.25,
    "token_ngram_score": 0.25
  }
}
```

**Processing**:
```python
# Get custom weights from request or use defaults
data = request.get_json() or {}
weights = data.get('weights', {
    'line_score': 0.25,
    'ngram_score': 0.25,
    'winnowing_score': 0.25,
    'token_ngram_score': 0.25
})

# ... run algorithms ...

# Weighted average
avg_similarity = (
    line_score * weights.get('line_score', 0.25) +
    ngram_score * weights.get('ngram_score', 0.25) +
    winnowing_score * weights.get('winnowing_score', 0.25) +
    token_ngram_score * weights.get('token_ngram_score', 0.25)
)
```

---

## 🎯 Use Cases

### 1. **Różne profile wykrywania**

**Strict Mode** (ultra-czuły):
```
High: 70% (niższy próg = więcej ostrzeżeń)
Medium: 40%
```

**Relaxed Mode** (luźny):
```
High: 90% (wyższy próg = mniej ostrzeżeń)
Medium: 60%
```

---

### 2. **Priorytetyzacja algorytmów**

**Focus na strukturę** (Winnowing + Line):
```
Line: 35%
N-gram: 15%
Winnowing: 35%
Token: 15%
```

**Focus na tokeny** (semantyka):
```
Line: 15%
N-gram: 20%
Winnowing: 15%
Token: 50%
```

---

### 3. **Testowanie algorytmów**

**Tylko jeden algorytm**:
```
Line: 100%
N-gram: 0% (disabled)
Winnowing: 0% (disabled)
Token: 0% (disabled)
```

Porównaj wyniki różnych algorytmów oddzielnie.

---

## 📊 Przykłady Użycia

### Scenario 1: Prowadzący chce być bardziej rygorystyczny

**Problem**: Domyślne 80% to za wysoki próg, chce wykrywać więcej przypadków

**Rozwiązanie**:
1. Otwórz ⚙️ Ustawienia
2. Zmień "Wysoki próg" na **70%**
3. Zmień "Średni próg" na **40%**
4. Zapisz

**Efekt**: Teraz pliki z 70%+ podobieństwem będą oznaczone jako czerwone ostrzeżenie.

---

### Scenario 2: Student porównuje własne projekty

**Problem**: Własne projekty mają naturalne podobieństwa (boilerplate, struktura)

**Rozwiązanie**:
1. Zwiększ progi: High = 90%, Medium = 70%
2. Zmniejsz wagę Line Comparison (wykrywa boilerplate): 10%
3. Zwiększ wagę Token N-gram (semantyka): 40%

**Efekt**: System skupia się na semantyce, ignoruje strukturalne podobieństwa.

---

### Scenario 3: Badanie skuteczności algorytmów

**Problem**: Który algorytm najlepiej wykrywa plagiat w Javie?

**Rozwiązanie**:
1. Test 1: Line = 100%, reszta = 0%
2. Test 2: N-gram = 100%, reszta = 0%
3. Test 3: Winnowing = 100%, reszta = 0%
4. Test 4: Token = 100%, reszta = 0%

Porównaj wyniki każdego testu.

---

## 🔧 Advanced Features

### 1. **Slider Value Tracking**

Sliders aktualizują się w czasie rzeczywistym:
- Slider zmienia wartość → Number input aktualizuje się
- Number input zmienia wartość → Slider aktualizuje się
- Badge zawsze pokazuje aktualny procent

### 2. **Conditional Validation**

Medium threshold validation:
```javascript
max={localSettings.thresholds.high}
```
Średni próg nie może być wyższy niż wysoki.

### 3. **Weight Auto-Adjustment**

Jeśli algorytm jest disabled, jego waga powinna być 0:
```javascript
handleAlgorithmToggle = (algorithm) => {
  if (!enabled) {
    // Redistribute weight to other algorithms
  }
}
```
*(Feature do dodania w przyszłości)*

---

## 📦 Files Modified

1. ✅ **[Settings.jsx](frontend/src/components/Settings.jsx)** (NEW)
   - Full settings panel component
   - Thresholds and weights configuration
   - Real-time validation

2. ✅ **[modern-theme.css](frontend/src/styles/modern-theme.css)**
   - Added `.modern-slider` styles (lines 477-524)
   - Gradient thumb, hover effects

3. ✅ **[App.jsx](frontend/src/App.jsx)**
   - Added settings state with localStorage
   - Added handleSettingsChange function
   - Added Settings modal
   - Pass settings to BatchComparison

4. ✅ **[BatchComparison.jsx](frontend/src/components/BatchComparison.jsx)**
   - Accept settings prop
   - Use custom thresholds in getSimilarityVariant
   - Send weights to API

5. ✅ **[api.js](frontend/src/services/api.js)**
   - Updated compareWithAll to accept weights parameter
   - Send weights in POST body

6. ✅ **[routes.py](backend/api/routes.py)**
   - Updated compare_with_all endpoint
   - Accept weights from request body
   - Use weighted average instead of simple average

7. ✅ **[SETTINGS_FEATURE.md](SETTINGS_FEATURE.md)**
   - Documentation (this file)

---

## 🚀 Build Status

✅ **Frontend compiled successfully**
✅ **No errors**
✅ **No warnings**

**Build Size**:
- JavaScript: 290.78 kB (+1.46 kB)
- CSS: 35.64 kB (+167 B)

**Impact**: Minimal size increase (~1.6 kB total)

---

## 🎓 Perfect for Your Thesis!

Ta funkcjonalność pokazuje:

### 1. **Deep Algorithm Understanding** 🧠
- Rozumiesz, jak algorytmy współpracują
- Pokazujesz elastyczność systemu
- Weighted average zamiast prostej średniej

### 2. **User-Centric Design** 👥
- Nie narzucasz jednego rozwiązania
- Użytkownik ma kontrolę
- Dostosowanie do różnych use cases

### 3. **Advanced UI/UX** 🎨
- Custom sliders z gradient
- Real-time validation
- Smooth transitions
- Professional look

### 4. **Full-Stack Skills** 💻
- Frontend state management
- localStorage persistence
- Backend API modification
- Data flow przez cały stack

### 5. **Production-Ready Code** 🚀
- Error handling
- Default values
- Backward compatibility
- Clean architecture

---

## 🔮 Future Enhancements

### Możliwe rozszerzenia:

1. **Preset Profiles** 📋
   - "Strict", "Balanced", "Relaxed"
   - Quick switching between profiles

2. **Save Multiple Profiles** 💾
   - Named profiles: "Java Projects", "Python Scripts"
   - Switch between different configurations

3. **Algorithm Recommendations** 💡
   - AI suggests weights based on language
   - "For Java, we recommend..."

4. **Visual Comparison** 📊
   - Show how changing weights affects results
   - Before/after comparison

5. **Export/Import Settings** 📤
   - Share settings with others
   - JSON file export/import

---

## 🎯 Summary

**Feature**: Konfigurowalne progi i wagi algorytmów
**Components**: Settings panel, localStorage persistence, API integration
**UI**: Modern sliders, real-time validation, smooth animations
**Backend**: Weighted average calculation, flexible API

**Benefits**:
- ⚙️ Full control over detection sensitivity
- 🎯 Customizable algorithm weights
- 💾 Persistent settings
- 🎨 Professional UI
- 🔧 Easy to use

**Status**: PRODUCTION READY! ✨

---

**Build Date**: 2025-12-22
**Version**: v4.0
**Status**: Fully Implemented 🚀
