@echo off
title NOVA Chatbot Launcher
color 0A

echo.
echo  ================================================
echo    NOVA AI Chatbot — Starting All Services...
echo  ================================================
echo.

:: ── Resolve the directory of this .bat file ──────────────────────────────────
set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"

:: ── Check that both folders exist ────────────────────────────────────────────
if not exist "%BACKEND%\main.py" (
    echo  [ERROR] backend\main.py not found. Make sure you are running this from
    echo          the ChatBot project root.
    pause
    exit /b 1
)

if not exist "%FRONTEND%\package.json" (
    echo  [ERROR] frontend\package.json not found. Make sure you are running this from
    echo          the ChatBot project root.
    pause
    exit /b 1
)

:: ── Launch Backend in a new terminal window ───────────────────────────────────
echo  [1/2] Starting FastAPI Backend on http://localhost:8000 ...
start "NOVA — Backend (FastAPI)" cmd /k "cd /d "%BACKEND%" && uvicorn main:app --reload --host 0.0.0.0 --port 8000"

:: Short pause so backend gets a head start
timeout /t 2 /nobreak >nul

:: ── Launch Frontend in a new terminal window ──────────────────────────────────
echo  [2/2] Starting React Frontend on http://localhost:5173 ...
start "NOVA — Frontend (Vite)" cmd /k "cd /d "%FRONTEND%" && npm run dev"

:: ── Wait a moment then open the browser ──────────────────────────────────────
echo.
echo  Both services are launching in separate windows.
echo  Opening NOVA in your browser in 4 seconds...
timeout /t 4 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo  ================================================
echo    NOVA is running!
echo    Backend  →  http://localhost:8000
echo    Frontend →  http://localhost:5173
echo    API Docs →  http://localhost:8000/docs
echo  ================================================
echo.
echo  To stop: close the two terminal windows that opened,
echo           or press Ctrl+C in each of them.
echo.
pause
