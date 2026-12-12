Write-Host "Starting HireFlow Backend (Django :8000) & Frontend (Vite :5173)..." -ForegroundColor Cyan

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; .\.venv\Scripts\python.exe manage.py migrate; .\.venv\Scripts\python.exe manage.py seed_hireflow; .\.venv\Scripts\python.exe manage.py runserver 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"
