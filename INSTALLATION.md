# Instrukcja instalacji i uruchomienia

## Wymagania wstępne

- Python 3.8 lub nowszy
- Node.js 16 lub nowszy
- npm lub yarn

## Instalacja

### 1. Backend (Python + Flask)

Otwórz terminal w katalogu projektu i wykonaj:

```bash
# Przejdź do katalogu backend
cd backend

# Zainstaluj zależności
pip install -r requirements.txt
```

### 2. Frontend (React)

Otwórz nowy terminal w katalogu projektu i wykonaj:

```bash
# Przejdź do katalogu frontend
cd frontend

# Zainstaluj zależności
npm install
```

## Uruchomienie aplikacji

### Uruchomienie backendu

W terminalu w katalogu `backend`:

```bash
python app.py
```

Backend uruchomi się na: **http://localhost:5000**

Zobaczysz:
```
🚀 Starting Plagiarism Detection API
🌐 Server running on: http://localhost:5000
📊 API endpoints: http://localhost:5000/api
💚 Health check: http://localhost:5000/api/health
```

### Uruchomienie frontendu

W drugim terminalu w katalogu `frontend`:

```bash
npm start
```

Frontend uruchomi się na: **http://localhost:3000**

Przeglądarka powinna otworzyć się automatycznie. Jeśli nie, otwórz ręcznie: http://localhost:3000

## Struktura aplikacji po uruchomieniu

```
Terminal 1: Backend (Flask)
└── http://localhost:5000

Terminal 2: Frontend (React)
└── http://localhost:3000
```

## Testowanie instalacji

1. Sprawdź czy backend działa:
   - Otwórz http://localhost:5000/api/health
   - Powinien zwrócić: `{"status": "ok", ...}`

2. Sprawdź czy frontend działa:
   - Otwórz http://localhost:3000
   - Aplikacja powinna się załadować
   - W prawym górnym rogu powinno być: "● API połączone" (zielony kolor)

## Rozwiązywanie problemów

### Backend nie uruchamia się

1. Sprawdź czy masz zainstalowanego Pythona:
   ```bash
   python --version
   ```

2. Sprawdź czy wszystkie zależności są zainstalowane:
   ```bash
   pip list
   ```

3. Jeśli błąd "ModuleNotFoundError":
   ```bash
   pip install -r requirements.txt --force-reinstall
   ```

### Frontend nie uruchamia się

1. Sprawdź czy masz Node.js:
   ```bash
   node --version
   npm --version
   ```

2. Usuń `node_modules` i zainstaluj ponownie:
   ```bash
   rm -rf node_modules
   npm install
   ```

### "API niedostępne" w aplikacji

1. Upewnij się że backend działa (Terminal 1)
2. Sprawdź czy port 5000 nie jest zajęty
3. Sprawdź CORS - backend powinien akceptować requesty z http://localhost:3000

### Port już zajęty

Backend (5000):
```bash
# Windows
netstat -ano | findstr :5000

# Linux/Mac
lsof -i :5000
```

Frontend (3000):
```bash
# Windows
netstat -ano | findstr :3000

# Linux/Mac
lsof -i :3000
```

## Pierwsze kroki po instalacji

1. Prześlij przykładowy plik z kodem (.py, .java, .js, etc.)
2. Prześlij drugi plik
3. Zaznacz oba pliki na liście
4. Kliknij "Porównaj wybrane"

## Lokalizacja bazy danych

Baza danych SQLite będzie utworzona w:
```
data/plagiarism.db
```

Przesłane pliki będą w:
```
data/uploads/
```
