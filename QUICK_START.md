# Quick Start - Szybki start

## Pierwsza instalacja

### Windows

1. Otwórz terminal w katalogu projektu

2. Zainstaluj backend:
```bash
cd backend
pip install -r requirements.txt
cd ..
```

3. Zainstaluj frontend:
```bash
cd frontend
npm install
cd ..
```

## Uruchomienie (po instalacji)

### Metoda 1: Automatycznie (Windows)

Kliknij dwukrotnie na plik:
```
start.bat
```

To uruchomi backend i frontend automatycznie w osobnych oknach.

### Metoda 2: Ręcznie

**Terminal 1 - Backend:**
```bash
cd backend
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

## Pierwsze uruchomienie

1. Backend uruchomi się na: http://localhost:5000
2. Frontend uruchomi się na: http://localhost:3000
3. Przeglądarka otworzy się automatycznie
4. Jeśli w prawym górnym rogu widzisz "● API połączone" - wszystko działa!

## Testowanie

1. Kliknij "Choose File" i wybierz plik z kodem (np. .py, .js)
2. Kliknij "Prześlij plik"
3. Powtórz dla drugiego pliku
4. Zaznacz checkboxy przy dwóch plikach
5. Kliknij "Porównaj wybrane (2/2)"

## Zatrzymanie aplikacji

- Naciśnij `Ctrl + C` w każdym terminalu
- Lub zamknij okna terminali

## Struktura projektu

```
inzynierkav2/
├── backend/          # Serwer Flask (Python)
├── frontend/         # Aplikacja React
├── data/            # Baza danych i przesłane pliki
├── docs/            # Dokumentacja do pracy inżynierskiej
├── start.bat        # Skrypt uruchamiający (Windows)
└── README.md        # Dokumentacja
```

## Pomoc

Jeśli coś nie działa, sprawdź:
- [INSTALLATION.md](INSTALLATION.md) - szczegółowa instrukcja
- Czy masz zainstalowane Python i Node.js
- Czy porty 5000 i 3000 są wolne
