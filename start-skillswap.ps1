# Lance MongoDB local (port 27017) + SkillSwap MERN (port 5000)
$nodeDir = "$env:LOCALAPPDATA\Programs\nodejs"
$mongoBin = "$env:LOCALAPPDATA\Programs\mongodb\bin"
$mongoData = "$env:LOCALAPPDATA\Programs\mongodb\data"
$env:PATH = "$nodeDir;$mongoBin;$env:PATH"

New-Item -ItemType Directory -Force -Path $mongoData | Out-Null

$mongoRunning = Get-Process -Name mongod -ErrorAction SilentlyContinue
if (-not $mongoRunning) {
  Write-Host "Démarrage de MongoDB local sur 127.0.0.1:27017..." -ForegroundColor Cyan
  Start-Process -FilePath "$mongoBin\mongod.exe" -ArgumentList "--dbpath `"$mongoData`" --port 27017 --bind_ip 127.0.0.1" -WindowStyle Hidden
  Start-Sleep -Seconds 2
} else {
  Write-Host "MongoDB est déjà en cours d'exécution." -ForegroundColor Green
}

Write-Host "Démarrage de SkillSwap sur http://localhost:5000 ..." -ForegroundColor Green
Set-Location $PSScriptRoot
node backend/server.js
