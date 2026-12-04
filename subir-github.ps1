param(
    [Parameter(Mandatory=$true)]
    [string]$RepoUrl
)

Write-Host "=== Inicializando repositorio Git para Crypt Cells 64 ===" -ForegroundColor Cyan
git init
git branch -M main
git add .
git commit -m "feat: Crypt Cells 64 - Spring Boot 2D 64-bit platformer com sensores mobile"
git remote remove origin 2>$null
git remote add origin $RepoUrl
git push -u origin main
Write-Host "=== Projeto enviado com sucesso para $RepoUrl ===" -ForegroundColor Green
