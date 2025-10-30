@echo off
echo 📦 Preparing PatientCare for GitHub Upload
echo ==========================================
echo.

echo Creating clean copy for upload...

:: Create upload directory
if exist "PatientCare-Upload" rmdir /s /q "PatientCare-Upload"
mkdir "PatientCare-Upload"

echo ✅ Created upload directory
echo.

echo 📁 Copying essential files...

:: Copy frontend folder (excluding node_modules)
xcopy "frontend" "PatientCare-Upload\frontend" /E /I /Q /EXCLUDE:exclude-list.txt

:: Copy root files
copy "README.md" "PatientCare-Upload\" >nul 2>&1
copy "package.json" "PatientCare-Upload\" >nul 2>&1
copy "initialize-data.html" "PatientCare-Upload\" >nul 2>&1
copy ".gitignore" "PatientCare-Upload\" >nul 2>&1
copy "DEMO_FEATURES.md" "PatientCare-Upload\" >nul 2>&1
copy "LOGIN_CREDENTIALS.md" "PatientCare-Upload\" >nul 2>&1
copy "GITHUB_SETUP_GUIDE.md" "PatientCare-Upload\" >nul 2>&1
copy "UPLOAD_TO_GITHUB_GUIDE.md" "PatientCare-Upload\" >nul 2>&1

:: Copy backend folder (if exists, excluding node_modules)
if exist "backend" xcopy "backend" "PatientCare-Upload\backend" /E /I /Q /EXCLUDE:exclude-list.txt

:: Copy docs folder (if exists)
if exist "docs" xcopy "docs" "PatientCare-Upload\docs" /E /I /Q

echo ✅ Files copied successfully
echo.

echo 📋 Next Steps:
echo 1. Open the 'PatientCare-Upload' folder
echo 2. Select ALL files and folders inside it
echo 3. Go to: https://github.com/lulwaalaliarray/Updated
echo 4. Click "Add file" → "Upload files"
echo 5. Drag and drop all the selected files
echo 6. Add commit message and click "Commit changes"
echo.

echo 🎉 Your files are ready for upload!
echo 📁 Upload folder: PatientCare-Upload
echo 🔗 GitHub repo: https://github.com/lulwaalaliarray/Updated
echo.

:: Create exclude list for xcopy
echo node_modules > exclude-list.txt
echo .git >> exclude-list.txt
echo dist >> exclude-list.txt
echo build >> exclude-list.txt
echo *.log >> exclude-list.txt

pause