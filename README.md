# System wykrywania plagiatu w kodzie źródłowym

Projekt pracy inżynierskiej - system do wykrywania podobieństw i potencjalnego plagiatu w kodzie źródłowym.

## Stack technologiczny
- **Backend**: Python 3.x + Flask
- **Frontend**: React + Bootstrap 5
- **Database**: SQLite
- **Visualizations**: Chart.js

## 🎯 Algorytmy wykrywania plagiatu

System wykorzystuje **4 główne algorytmy** do wykrywania podobieństw:

### Algorytmy główne (wliczone do średniej):
1. ✅ **Line Comparison** - porównanie znormalizowanych linii kodu
2. ✅ **N-gram Analysis (n=5)** - porównanie 5-gramów tekstowych
3. ✅ **Winnowing (k=5, w=4)** - fingerprinting używany w Stanford MOSS
4. ✅ **Token N-gram (n=3)** - porównanie 3-gramów tokenów kodu

### Algorytm dodatkowy (informacja dodatkowa):
5. ✅ **Comment & String Analysis** - wykrywanie zapomnianych komentarzy i stringów

**Średnia podobieństwa** obliczana jest z 4 głównych algorytmów. Comment & String Analysis służy jako dodatkowy wskaźnik.

📖 Szczegóły: [ALGORITHMS_SUMMARY.md](ALGORITHMS_SUMMARY.md)

## Szybki start

### Instalacja (pierwsza uruchomienie)

**Backend:**
```bash
cd backend
pip install -r requirements.txt
```

**Frontend:**
```bash
cd frontend
npm install
```

### Uruchomienie

**Metoda 1 - Automatycznie (Windows):**
```bash
start.bat
```

**Metoda 2 - Ręcznie:**

Terminal 1 (Backend):
```bash
cd backend
python app.py
```

Terminal 2 (Frontend):
```bash
cd frontend
npm start
```

Aplikacja będzie dostępna na:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

Szczegółowa instrukcja: [QUICK_START.md](QUICK_START.md) lub [INSTALLATION.md](INSTALLATION.md)

## Struktura projektu
Zobacz [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)

## Wymagania
Zobacz [REQUIREMENTS.md](REQUIREMENTS.md)

## Dokumentacja dla pracy inżynierskiej
- [Dziennik rozwoju](docs/DEVELOPMENT_DIARY.md)
- [Log decyzji](docs/DECISION_LOG.md)
- [Bibliografia](docs/BIBLIOGRAPHY.md)
- [Pomocnik do pracy](THESIS_HELPER.md)

## Autor
Piotr Barański

## Licencja
MIT (dla celów akademickich)
