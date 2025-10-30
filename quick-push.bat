@echo off
echo 🚀 Quick Push to lulwaalaliarray/Updated
echo ========================================
echo.

git add .
git commit -m "Update PatientCare: Enhanced admin panel, pagination, and authentication fixes"
git remote remove origin 2>nul
git remote add origin https://github.com/lulwaalaliarray/Updated.git
git branch -M main
git push -u origin main

echo.
echo 🎉 Done! Check: https://github.com/lulwaalaliarray/Updated
pause