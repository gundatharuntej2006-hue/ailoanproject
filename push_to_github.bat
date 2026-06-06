@echo off
title Push Credit Risk Project to GitHub
echo =====================================================================
echo           PUSH CREDIT RISK DASHBOARD PROJECT TO GITHUB
echo =====================================================================
echo.

git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo -----------------------------------------------------------------
    echo WARNING: Git is not currently installed or not in your PATH.
    echo -----------------------------------------------------------------
    echo To push this project to GitHub, please:
    echo 1. Download and install Git from: https://git-scm.com/
    echo 2. Complete the installation wizard (using default settings).
    echo 3. Re-run this script to automatically push the project.
    echo.
    pause
    exit /b 1
)

echo [1/5] Initializing Local Git Repository...
if not exist .git (
    git init
    echo Git repository initialized.
) else (
    echo Git repository already initialized.
)
echo.

echo [2/5] Setting Remote Origin...
echo Target Repository: https://github.com/gundatharuntej2006-hue/ailoanproject
git remote remove origin >nul 2>&1
git remote add origin https://github.com/gundatharuntej2006-hue/ailoanproject.git
echo Remote origin set.
echo.

echo [3/5] Creating .gitignore and Staging Files...
(
echo node_modules/
echo __pycache__/
echo *.pkl
echo *.log
echo .system_generated/
echo .ipynb_checkpoints/
echo frontend/node_modules/
echo frontend/dist/
echo .env
) > .gitignore
echo created .gitignore.

echo Staging all files...
git add .
echo.

echo [4/5] Committing Changes...
git commit -m "Initialize Credit Risk Modeling Dashboard with FastAPI Backend and React Frontend"
echo.

echo [5/5] Pushing to GitHub (main branch)...
echo.
echo NOTE: If this is the first time you are pushing, GitHub may prompt you
echo to sign in via a browser window. Please complete the login.
echo.
git branch -M main
git push -u origin main

echo.
echo =====================================================================
echo SUCCESS: Your completed project has been pushed to GitHub!
echo =====================================================================
echo.
pause
