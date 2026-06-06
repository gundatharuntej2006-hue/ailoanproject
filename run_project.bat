@echo off
title Credit Risk Modeling Dashboard Launcher
echo =====================================================================
echo           CREDIT RISK MODELING FOR RETAIL BANKING
echo                     LAUNCHER SCRIPT
echo =====================================================================
echo.

echo [1/3] Checking Python Dependencies...
python -m pip install pandas scikit-learn numpy fastapi uvicorn || (
    echo.
    echo ERROR: Failed to install Python dependencies. Please ensure Python is installed and added to PATH.
    pause
    exit /b 1
)
echo.

echo [2/3] Starting FastAPI ML Backend Server...
echo Launching uvicorn server on http://127.0.0.1:8000
start "FastAPI ML Backend" cmd /k "cd backend && python server.py"
echo.

echo [3/3] Checking Frontend Node Dependencies...
cd frontend
if not exist node_modules (
    echo node_modules folder not found. Installing packages with npm install...
    echo (This may take a minute or two...)
    call npm install || (
        echo.
        echo ERROR: npm install failed. Please check your Node.js installation.
        pause
        exit /b 1
      )
) else (
    echo node_modules already exists. Skipping npm install.
)
echo.

echo =====================================================================
echo SUCCESS: Launching Vite frontend server...
echo The browser will open the dev environment shortly (typically http://localhost:5173).
echo To stop everything, close both terminal windows.
echo =====================================================================
echo.
call npm run dev

pause
