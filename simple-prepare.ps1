# Simple file preparation for GitHub upload
Write-Host "📦 Preparing PatientCare files for GitHub upload..." -ForegroundColor Green

# Create upload directory
$uploadDir = "PatientCare-Upload"
if (Test-Path $uploadDir) {
    Remove-Item $uploadDir -Recurse -Force
}
New-Item -ItemType Directory -Path $uploadDir | Out-Null

Write-Host "✅ Created upload directory" -ForegroundColor Green

# Copy essential files and folders
$itemsToCopy = @(
    "frontend",
    "backend", 
    "README.md",
    "package.json",
    "initialize-data.html",
    ".gitignore",
    "DEMO_FEATURES.md",
    "LOGIN_CREDENTIALS.md",
    "GITHUB_SETUP_GUIDE.md"
)

foreach ($item in $itemsToCopy) {
    if (Test-Path $item) {
        if (Test-Path $item -PathType Container) {
            # It's a directory
            Write-Host "Copying folder: $item" -ForegroundColor Yellow
            Copy-Item $item -Destination $uploadDir -Recurse -Force
            
            # Remove node_modules if it exists
            $nodeModulesPath = Join-Path $uploadDir $item "node_modules"
            if (Test-Path $nodeModulesPath) {
                Remove-Item $nodeModulesPath -Recurse -Force
                Write-Host "  Removed node_modules from $item" -ForegroundColor Cyan
            }
        } else {
            # It's a file
            Write-Host "Copying file: $item" -ForegroundColor Yellow
            Copy-Item $item -Destination $uploadDir -Force
        }
    }
}

Write-Host ""
Write-Host "🎉 Files prepared successfully!" -ForegroundColor Green
Write-Host "📁 Upload folder: $uploadDir" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Yellow
Write-Host "1. Go to: https://github.com/lulwaalaliarray/Updated" -ForegroundColor White
Write-Host "2. Click 'Add file' → 'Upload files'" -ForegroundColor White
Write-Host "3. Open the '$uploadDir' folder" -ForegroundColor White
Write-Host "4. Select ALL files inside (Ctrl+A)" -ForegroundColor White
Write-Host "5. Drag and drop them into GitHub" -ForegroundColor White
Write-Host "6. Add commit message and click 'Commit changes'" -ForegroundColor White

# Open the upload folder
Start-Process explorer.exe -ArgumentList $uploadDir
Write-Host ""
Write-Host "📂 Upload folder opened!" -ForegroundColor Green