# Prepare PatientCare for GitHub Upload
Write-Host "📦 Preparing PatientCare for GitHub Upload" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

# Create upload directory
$uploadDir = "PatientCare-Upload"
if (Test-Path $uploadDir) {
    Remove-Item $uploadDir -Recurse -Force
}
New-Item -ItemType Directory -Path $uploadDir | Out-Null

Write-Host "✅ Created upload directory: $uploadDir" -ForegroundColor Green
Write-Host ""

# Files and folders to exclude
$excludePatterns = @(
    "node_modules",
    ".git",
    "dist",
    "build",
    "*.log",
    "PatientCare-Upload"
)

# Function to check if path should be excluded
function Should-Exclude($path) {
    foreach ($pattern in $excludePatterns) {
        if ($path -like "*$pattern*") {
            return $true
        }
    }
    return $false
}

Write-Host "📁 Copying files (excluding node_modules, .git, etc.)..." -ForegroundColor Yellow

# Copy all files and folders except excluded ones
Get-ChildItem -Path "." -Recurse | ForEach-Object {
    $relativePath = $_.FullName.Substring((Get-Location).Path.Length + 1)
    
    if (-not (Should-Exclude $relativePath)) {
        $destinationPath = Join-Path $uploadDir $relativePath
        $destinationDir = Split-Path $destinationPath -Parent
        
        # Create directory if it doesn't exist
        if (-not (Test-Path $destinationDir)) {
            New-Item -ItemType Directory -Path $destinationDir -Force | Out-Null
        }
        
        # Copy file
        if ($_.PSIsContainer -eq $false) {
            Copy-Item $_.FullName $destinationPath -Force
        }
    }
}

Write-Host "✅ Files copied successfully!" -ForegroundColor Green
Write-Host ""

# Show what was copied
Write-Host "📊 Upload Contents:" -ForegroundColor Yellow
Get-ChildItem $uploadDir -Recurse -Directory | ForEach-Object {
    $indent = "  " * (($_.FullName.Split('\').Count) - 2)
    Write-Host "$indent📁 $($_.Name)" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host "1. Open the '$uploadDir' folder" -ForegroundColor White
Write-Host "2. Select ALL files and folders inside it (Ctrl+A)" -ForegroundColor White
Write-Host "3. Go to: https://github.com/lulwaalaliarray/Updated" -ForegroundColor Cyan
Write-Host "4. Click 'Add file' → 'Upload files'" -ForegroundColor White
Write-Host "5. Drag and drop all selected files" -ForegroundColor White
Write-Host "6. Add commit message: 'Update PatientCare with enhanced features'" -ForegroundColor White
Write-Host "7. Click 'Commit changes'" -ForegroundColor White
Write-Host ""

Write-Host "🎉 Your files are ready for upload!" -ForegroundColor Green
Write-Host "📁 Upload folder: $uploadDir" -ForegroundColor Cyan
Write-Host "🔗 GitHub repo: https://github.com/lulwaalaliarray/Updated" -ForegroundColor Cyan
Write-Host ""

# Open the upload folder
Start-Process explorer.exe -ArgumentList $uploadDir

Write-Host "📂 Upload folder opened in Explorer!" -ForegroundColor Green
Read-Host "Press Enter to continue"