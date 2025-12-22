# Log decyzji projektowych

## 2025-12-16 - Wybór stack'u technologicznego

### Problem
Wybór odpowiednich technologii dla systemu wykrywania plagiatu

### Rozważane opcje
1. Python (Flask) vs Node.js (Express)
2. SQLite vs PostgreSQL vs MongoDB
3. React vs Vue.js vs Angular

### Wybrane rozwiązanie
- **Backend**: Python + Flask
- **Database**: SQLite
- **Frontend**: React + Bootstrap

### Uzasadnienie
- Python: doskonały do przetwarzania tekstu, bogata biblioteka do analizy kodu (ast, tokenize)
- Flask: lekki framework, łatwy w setupie
- SQLite: wystarczający dla pracy inżynierskiej, brak potrzeby osobnego serwera DB
- React: popularny, dobrze współpracuje z Bootstrap
- Bootstrap: szybkie prototypowanie UI
- Chart.js: prosta integracja z React, dobre wizualizacje

---

## 2025-12-16 - Struktura projektu

### Problem
Jak zorganizować kod aby był przejrzysty i łatwy w rozwoju

### Wybrane rozwiązanie
Separacja modułów analizy (każdy algorytm w osobnym pliku)

### Uzasadnienie
- Łatwiejsze testowanie poszczególnych algorytmów
- Możliwość rozwijania niezależnie
- Klarowna struktura dla celów dokumentacji w pracy
- Każdy moduł może być opisany osobno w pracy inżynierskiej

---
