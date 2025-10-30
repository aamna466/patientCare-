# Fix Git PATH and Push to GitHub
Write-Host "🔧 Fixing Git PATH and Pushing to GitHub" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

# Common Git installation paths
$gitPaths = @(
    "C:\Program Files\Git\bin\git.exe",
    "C:\Program Files (x86)\Git\bin\git.exe",
    "C:\Users\$env:USERNAME\AppData\Local\Programs\Git\bin\git.exe",
    "C:\Git\bin\git.exe",
    "C:\Program Files\Git\cmd\git.exe",
    "C:\Program Files (x86)\Git\cmd\git.exe"
)

$gitExe = $null

Write-Host "🔍 Searching for Git installation..." -ForegroundColor Yellow

foreach ($path in $gitPaths) {
    if (Test-Path $path) {
        $gitExe = $path
        Write-Host "✅ Found Git at: $path" -ForegroundColor Green
        break
    }
}

if (-not $gitExe) {
    Write-Host "❌ Git not found in common locations!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Let's search your entire system..." -ForegroundColor Yellow
    
    # Search for git.exe in common drives
    $drives = Get-PSDrive -PSProvider FileSystem | Where-Object { $_.Name -match '^[C-Z]$' }
    
    foreach ($drive in $drives) {
        Write-Host "Searching $($drive.Name):\ ..." -ForegroundColor Cyan
        try {
            $found = Get-ChildItem "$($drive.Name):\" -Recurse -Name "git.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
            if ($found) {
                $gitExe = Join-Path "$($drive.Name):\" $found
                Write-Host "✅ Found Git at: $gitExe" -ForegroundColor Green
                break
            }
        } catch {
            # Continue searching
        }
    }
}

if (-not $gitExe) {
    Write-Host "❌ Could not find Git installation!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "Or use the web upload method instead." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "🚀 Using Git at: $gitExe" -ForegroundColor Green
Write-Host ""

# Function to run git commands with full path
function Invoke-Git {
    param([string]$Arguments)
    & $gitExe $Arguments.Split(' ')
}

# Check Git version
Write-Host "📋 Checking Git version..." -ForegroundColor Yellow
try {
    $version = & $gitExe --version
    Write-Host "✅ $version" -ForegroundColor Green
} catch {
    Write-Host "❌ Error running Git: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Configure Git if needed
Write-Host "📋 Checking Git configuration..." -ForegroundColor Yellow
$userName = & $gitExe config --global user.name 2>$null
$userEmail = & $gitExe config --global user.email 2>$null

if (-not $userName) {
    $inputName = Read-Host "Enter your name for Git commits"
    & $gitExe config --global user.name "$inputName"
    Write-Host "✅ Git user name configured" -ForegroundColor Green
}

if (-not $userEmail) {
    $inputEmail = Read-Host "Enter your email for Git commits"
    & $gitExe config --global user.email "$inputEmail"
    Write-Host "✅ Git user email configured" -ForegroundColor Green
}

Write-Host ""

# Initialize repository if needed
Write-Host "📋 Checking Git repository..." -ForegroundColor Yellow
if (-not (Test-Path ".git")) {
    Write-Host "⚠️ No Git repository found. Initializing..." -ForegroundColor Yellow
    & $gitExe init
    Write-Host "✅ Git repository initialized" -ForegroundColor Green
}

Write-Host ""

# Add files
Write-Host "📋 Adding files to Git..." -ForegroundColor Yellow
& $gitExe add .
Write-Host "✅ Files added" -ForegroundColor Green

Write-Host ""

# Commit
Write-Host "📋 Committing changes..." -ForegroundColor Yellow
$commitMessage = Read-Host "Enter commit message (or press Enter for default)"
if (-not $commitMessage) {
    $commitMessage = "Update PatientCare: Enhanced admin panel, pagination, and authentication fixes"
}

& $gitExe commit -m "$commitMessage"
Write-Host "✅ Changes committed" -ForegroundColor Green

Write-Host ""

# Set remote
Write-Host "📋 Setting up remote repository..." -ForegroundColor Yellow
& $gitExe remote remove origin 2>$null
& $gitExe remote add origin https://github.com/lulwaalaliarray/Updated.git
Write-Host "✅ Remote repository set" -ForegroundColor Green

Write-Host ""

# Push to GitHub
Write-Host "📋 Pushing to GitHub..." -ForegroundColor Yellow
Write-Host "⚠️ You may be prompted for GitHub credentials" -ForegroundColor Yellow
Write-Host ""

try {
    & $gitExe branch -M main
    & $gitExe push -u origin main
    Write-Host ""
    Write-Host "🎉 SUCCESS! Your code has been pushed to GitHub!" -ForegroundColor Green
    Write-Host "🔗 Repository: https://github.com/lulwaalaliarray/Updated" -ForegroundColor Cyan
} catch {
    Write-Host ""
    Write-Host "❌ Push failed. Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "This might be due to:" -ForegroundColor Yellow
    Write-Host "1. Authentication issues (need GitHub token)" -ForegroundColor Yellow
    Write-Host "2. Repository doesn't exist" -ForegroundColor Yellow
    Write-Host "3. Network issues" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Manual command to try:" -ForegroundColor Yellow
    Write-Host "`"$gitExe`" push -u origin main" -ForegroundColor Cyan
}

Write-Host ""
Read-Host "Press Enter to exit"