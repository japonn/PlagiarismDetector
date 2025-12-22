@echo off
echo ====================================
echo Plagiarism Detection System
echo ====================================
echo.
echo Uruchamianie backendu i frontendu...
echo.

echo [1/2] Uruchamianie backendu (Flask)...
start cmd /k "cd backend && python app.py"

timeout /t 3 /nobreak > nul

echo [2/2] Uruchamianie frontendu (React)...
start cmd /k "cd frontend && npm start"

echo.
echo ====================================
echo Aplikacja uruchamia się...
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Otwórz http://localhost:3000 w przeglądarce
echo ====================================
pause
