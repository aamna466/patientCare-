@echo off
echo 📦 Preparing PatientCare for GitHub Upload
echo ==========================================
echo.

:: Create upload directory
if exist "PatientCare-Upload" rmdir /s /q "PatientCare-Upload"
mkdir "PatientCare-Upload"

echo ✅ Created upload directory
echo.

echo 📁 Copying files...

:: Copy essential files
if exist "README.md" copy "README.md" "PatientCare-Upload\" >nul
if exist "package.json" copy "package.json" "PatientCare-Upload\" >nul
if exist "initialize-data.html" copy "initialize-data.html" "PatientCare-Upload\" >nul
if exist ".gitignore" copy ".gitignore" "PatientCare-Upload\" >nul

:: Copy frontend folder (excluding node_modules)
if exist "frontend" (
    echo Copying frontend folder...
    xcopy "frontend" "PatientCare-Upload\frontend" /E /I /Q
    if exist "PatientCare-Upload\frontend\node_modules" (
        rmdir /s /q "PatientCare-Upload\frontend\node_modules"
        echo   Removed node_modules from frontend
    )
)

:: Copy backend folder (excluding node_modules)
if exist "backend" (
    echo Copying backend folder...
    xcopy "backend" "PatientCare-Upload\backend" /E /I /Q
    if exist "PatientCare-Upload\backend\node_modules" (
        rmdir /s /q "PatientCare-Upload\backend\node_modules"
        echo   Removed node_modules from backend
    )
)

:: Copy docs if exists
if exist "docs" xcopy "docs" "PatientCare-Upload\docs" /E /I /Q

echo.
echo 🎉 Files prepared successfully!
echo 📁 Upload folder: PatientCare-Upload
echo.
echo 📋 Next steps:
echo 1. Go to: https://github.com/lulwaalaliarray/Updated
echo 2. Click "Add file" → "Upload files"
echo 3. Open the PatientCare-Upload folder
echo 4. Select ALL files inside (Ctrl+A)
echo 5. Drag and drop them into GitHub
echo 6. Add commit message and click "Commit changes"
echo.

:: Open the upload folder
start "" "PatientCare-Upload"

echo 📂 Upload folder opened!
echo.
pause