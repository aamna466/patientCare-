@echo off
echo 🔧 Fixing Git PATH and Pushing to GitHub
echo ==========================================
echo.

echo 🔍 Searching for Git installation...

:: Check common Git installation paths
set "GIT_EXE="

if exist "C:\Program Files\Git\bin\git.exe" (
    set "GIT_EXE=C:\Program Files\Git\bin\git.exe"
    echo ✅ Found Git at: C:\Program Files\Git\bin\git.exe
    goto :found
)

if exist "C:\Program Files (x86)\Git\bin\git.exe" (
    set "GIT_EXE=C:\Program Files (x86)\Git\bin\git.exe"
    echo ✅ Found Git at: C:\Program Files (x86)\Git\bin\git.exe
    goto :found
)

if exist "C:\Program Files\Git\cmd\git.exe" (
    set "GIT_EXE=C:\Program Files\Git\cmd\git.exe"
    echo ✅ Found Git at: C:\Program Files\Git\cmd\git.exe
    goto :found
)

if exist "C:\Program Files (x86)\Git\cmd\git.exe" (
    set "GIT_EXE=C:\Program Files (x86)\Git\cmd\git.exe"
    echo ✅ Found Git at: C:\Program Files (x86)\Git\cmd\git.exe
    goto :found
)

echo ❌ Git not found in common locations!
echo.
echo Please install Git from: https://git-scm.com/download/win
echo Or use the web upload method instead.
echo.
pause
exit /b 1

:found
echo.
echo 🚀 Using Git at: %GIT_EXE%
echo.

:: Add Git to PATH for this session
set "PATH=%PATH%;C:\Program Files\Git\bin;C:\Program Files\Git\cmd;C:\Program Files (x86)\Git\bin;C:\Program Files (x86)\Git\cmd"

:: Test Git
echo 📋 Testing Git...
"%GIT_EXE%" --version
if %errorlevel% neq 0 (
    echo ❌ Error running Git
    pause
    exit /b 1
)

echo ✅ Git is working!
echo.

:: Add files
echo 📋 Adding files to Git...
"%GIT_EXE%" add .

:: Commit
echo 📋 Committing changes...
"%GIT_EXE%" commit -m "Update PatientCare: Enhanced admin panel, pagination, and authentication fixes"

:: Set remote
echo 📋 Setting up remote repository...
"%GIT_EXE%" remote remove origin 2>nul
"%GIT_EXE%" remote add origin https://github.com/lulwaalaliarray/Updated.git

:: Push
echo 📋 Pushing to GitHub...
echo ⚠️ You may be prompted for GitHub credentials
echo.

"%GIT_EXE%" branch -M main
"%GIT_EXE%" push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo 🎉 SUCCESS! Code pushed to GitHub!
    echo 🔗 https://github.com/lulwaalaliarray/Updated
) else (
    echo.
    echo ❌ Push failed. You may need to:
    echo 1. Set up GitHub authentication
    echo 2. Make sure the repository exists
    echo 3. Check your internet connection
)

echo.
pause