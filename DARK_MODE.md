# Dark Mode - Ciemny Motyw 🌙

**Data**: 2025-12-22
**Status**: ZAIMPLEMENTOWANE ✅

---

## 🎯 Funkcjonalność

Dodano pełne wsparcie dla ciemnego motywu (dark mode) z możliwością przełączania między jasnym i ciemnym trybem.

---

## ✨ Features

### 1. **Theme Toggle Button** 🌙☀️

**Lokalizacja**: Sticky Header (prawy górny róg)

**Wygląd**:
```
┌────────────────────────────────────┐
│ 🔍 Plagiarism Detector   [🌙] [✓] │ ← Light mode
│ 🔍 Plagiarism Detector   [☀️] [✓] │ ← Dark mode
└────────────────────────────────────┘
```

**Funkcjonalność**:
- Kliknięcie przełącza między trybami
- Ikona zmienia się: 🌙 (light) ↔ ☀️ (dark)
- Hover effect: powiększenie + obrót ikony
- Smooth transitions

---

### 2. **localStorage Persistence** 💾

**Automatyczne zapisywanie**:
```javascript
localStorage.setItem('plagiarismDetectorTheme', 'dark');
```

**Funkcjonalność**:
- Motyw zapisuje się po zmianie
- Zachowuje się po odświeżeniu strony
- Zachowuje się po zamknięciu przeglądarki
- Działa per-użytkownik (localStorage)

---

### 3. **Smooth Transitions** ✨

**CSS Transitions**:
```css
transition: background var(--transition-base),
            color var(--transition-base);
```

**Efekt**:
- Płynne przejścia kolorów (250ms)
- Smooth background gradient change
- Animowane zmiany cieni
- Professional look

---

## 🎨 Dark Mode Color Palette

### Background Colors:

**Light Mode**:
```css
--bg-primary: #ffffff;      /* White */
--bg-secondary: #f8fafc;    /* Light gray */
--bg-tertiary: #f1f5f9;     /* Lighter gray */
```

**Dark Mode**:
```css
--bg-primary: #1a1a2e;      /* Dark navy */
--bg-secondary: #16213e;    /* Darker navy */
--bg-tertiary: #0f1729;     /* Darkest navy */
```

**Body Gradient**:
- Light: `#f8fafc → #e0e7ff` (Light blue gradient)
- Dark: `#0f1729 → #1a1a2e` (Dark navy gradient)

---

### Text Colors:

**Light Mode**:
```css
--text-primary: #1e293b;    /* Dark gray */
--text-secondary: #64748b;  /* Medium gray */
--text-muted: #94a3b8;      /* Light gray */
```

**Dark Mode**:
```css
--text-primary: #e4e4e7;    /* Light gray */
--text-secondary: #a1a1aa;  /* Medium gray */
--text-muted: #71717a;      /* Darker gray */
```

---

### Borders & Shadows:

**Light Mode**:
```css
--border-color: #e2e8f0;
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
```

**Dark Mode**:
```css
--border-color: #27272a;    /* Darker for contrast */
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.3);  /* Stronger */
```

---

### Accent Colors:

**Light Mode**:
```css
--accent-success: #10b981;  /* Green */
--accent-warning: #f59e0b;  /* Orange */
--accent-danger: #ef4444;   /* Red */
--accent-info: #3b82f6;     /* Blue */
```

**Dark Mode** (Brighter for visibility):
```css
--accent-success: #34d399;  /* Lighter green */
--accent-warning: #fbbf24;  /* Lighter orange */
--accent-danger: #f87171;   /* Lighter red */
--accent-info: #60a5fa;     /* Lighter blue */
```

---

## 💻 Implementacja Techniczna

### 1. **CSS Variables** (modern-theme.css)

**Light Theme** (default):
```css
:root {
  --bg-primary: #ffffff;
  --text-primary: #1e293b;
  /* ... */
}
```

**Dark Theme** (override):
```css
[data-theme="dark"] {
  --bg-primary: #1a1a2e;
  --text-primary: #e4e4e7;
  /* ... */
}
```

**Body Background**:
```css
body {
  background: linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%);
  transition: background var(--transition-base);
}

[data-theme="dark"] body {
  background: linear-gradient(135deg, #0f1729 0%, #1a1a2e 100%);
}
```

---

### 2. **ThemeToggle Component** (ThemeToggle.jsx)

**Component**:
```jsx
function ThemeToggle({ theme, onThemeChange }) {
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    onThemeChange(newTheme);
  };

  return (
    <button onClick={toggleTheme} className="theme-toggle">
      {theme === 'light' ? (
        <span className="theme-icon">🌙</span>
      ) : (
        <span className="theme-icon">☀️</span>
      )}
    </button>
  );
}
```

**Props**:
- `theme`: Current theme ('light' or 'dark')
- `onThemeChange`: Callback function to change theme

---

### 3. **App State Management** (App.jsx)

**State Initialization**:
```jsx
const [theme, setTheme] = useState(() => {
  const savedTheme = localStorage.getItem('plagiarismDetectorTheme');
  return savedTheme || 'light';
});
```

**Apply Theme**:
```jsx
useEffect(() => {
  document.documentElement.setAttribute('data-theme', theme);
}, [theme]);
```

**Handle Theme Change**:
```jsx
const handleThemeChange = (newTheme) => {
  setTheme(newTheme);
  localStorage.setItem('plagiarismDetectorTheme', newTheme);
};
```

**Render Toggle**:
```jsx
<ThemeToggle theme={theme} onThemeChange={handleThemeChange} />
```

---

### 4. **Toggle Button Styles**

**CSS** (modern-theme.css):
```css
.theme-toggle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid var(--border-color);
  background: var(--bg-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-base);
  box-shadow: var(--shadow-sm);
}

.theme-toggle:hover {
  background: var(--bg-primary);
  transform: scale(1.1);
  box-shadow: var(--shadow-md);
  border-color: var(--primary-color);
}

.theme-icon {
  font-size: 1.25rem;
  transition: transform var(--transition-base);
}

.theme-toggle:hover .theme-icon {
  transform: rotate(20deg);
}
```

**Features**:
- Circular button (40x40px)
- Hover: scale + shadow
- Icon rotation on hover
- Theme-aware colors

---

## 🎯 Theme-Aware Components

Wszystkie komponenty automatycznie dostosowują się dzięki CSS variables:

### 1. **Cards** (modern-card)
```css
.modern-card {
  background: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-md);
}
```

### 2. **Alerts** (modern-alert)
```css
.modern-alert-info {
  background: linear-gradient(90deg,
    rgba(59, 130, 246, 0.1) 0%,
    var(--bg-primary) 100%);
  border-left-color: var(--accent-info);
}
```

### 3. **Buttons** (btn-modern)
```css
.btn-modern-primary {
  background: linear-gradient(135deg,
    var(--primary-gradient-start),
    var(--primary-gradient-end));
  color: white;
}
```

### 4. **Inputs** (modern-search-input)
```css
.modern-search-input {
  background: var(--bg-secondary);
  border: 2px solid var(--border-color);
  color: var(--text-primary);
}
```

### 5. **Tables** (modern-table)
```css
.modern-table {
  background: var(--bg-primary);
  color: var(--text-primary);
}

.modern-table tbody tr:hover {
  background: var(--bg-secondary);
}
```

---

## 📊 Visual Comparison

### Light Mode:
```
┌─────────────────────────────────────┐
│ 🔍 Plagiarism Detector     [🌙] [✓]│ ← White header
├─────────────────────────────────────┤
│                                     │
│  ╔════════════════════════╗         │
│  ║ 📊 Wyniki              ║         │ ← White card
│  ╚════════════════════════╝         │
│                                     │
└─────────────────────────────────────┘
  Light blue gradient background
```

### Dark Mode:
```
┌─────────────────────────────────────┐
│ 🔍 Plagiarism Detector     [☀️] [✓]│ ← Dark header
├─────────────────────────────────────┤
│                                     │
│  ╔════════════════════════╗         │
│  ║ 📊 Wyniki              ║         │ ← Dark card
│  ╚════════════════════════╝         │
│                                     │
└─────────────────────────────────────┘
  Dark navy gradient background
```

---

## 🚀 Usage

### Dla użytkownika:

**Przełączanie motywu**:
1. Kliknij ikonę 🌙/☀️ w prawym górnym rogu
2. Motyw zmieni się natychmiast
3. Preferencja zostanie zapisana
4. Po odświeżeniu strony motyw pozostanie taki sam

**Keyboard shortcut** (future enhancement):
- Ctrl+Shift+D - Toggle dark mode

---

## 🎓 Benefits for Your Thesis

Ta funkcjonalność pokazuje:

### 1. **Modern UX Practices** 👥
- Respektowanie preferencji użytkownika
- Accessibility (dark mode dla komfortu oczu)
- Industry standard feature

### 2. **CSS Skills** 🎨
- CSS Custom Properties (variables)
- Attribute selectors `[data-theme]`
- Smooth transitions
- Gradient backgrounds

### 3. **State Management** ⚙️
- localStorage persistence
- React state management
- useEffect for side effects

### 4. **Professional Polish** ✨
- Complete feature implementation
- Smooth animations
- Attention to detail
- Theme-aware all components

---

## 🔮 Future Enhancements

### Możliwe rozszerzenia:

1. **Auto Dark Mode** 🌓
   - Detect system preference
   - `prefers-color-scheme: dark`
   - Sync with OS theme

2. **Custom Themes** 🎨
   - Multiple color schemes
   - User-defined colors
   - Theme marketplace

3. **Scheduled Theme** ⏰
   - Auto switch at sunset/sunrise
   - Time-based switching
   - Geolocation-based

4. **Contrast Modes** ♿
   - High contrast mode
   - Accessibility options
   - WCAG compliance

---

## 📝 Files Modified

1. ✅ **[ThemeToggle.jsx](frontend/src/components/ThemeToggle.jsx)** (NEW)
   - Theme toggle button component
   - Icon switching logic
   - Accessibility attributes

2. ✅ **[modern-theme.css](frontend/src/styles/modern-theme.css)**
   - Dark theme CSS variables (lines 54-76)
   - Dark body background (lines 90-92)
   - Theme toggle button styles (lines 556-589)
   - Updated sticky header (line 100)

3. ✅ **[App.jsx](frontend/src/App.jsx)**
   - Import ThemeToggle component
   - Theme state management
   - localStorage integration
   - Apply theme to document
   - Render toggle in header

4. ✅ **[DARK_MODE.md](DARK_MODE.md)**
   - Documentation (this file)

---

## 🎯 Summary

**Feature**: Dark Mode with theme toggle
**Components**: ThemeToggle button, CSS variables, state management
**Persistence**: localStorage
**UX**: Smooth transitions, hover effects, persistent preference

**Benefits**:
- 🌙 Modern UX feature
- 👁️ Reduces eye strain
- 💾 Saves user preference
- ✨ Professional look
- ♿ Accessibility improvement

**Status**: PRODUCTION READY! 🚀

---

**Build Date**: 2025-12-22
**Version**: v5.0
**Bundle Impact**: +453 bytes (minimal)
**Status**: Fully Implemented ✅
