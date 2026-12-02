@echo off
chcp 65001 >nul
title Jornal - aberto no PC
cd /d "%~dp0motor"
set "PATH=%~dp0ferramentas\node;%PATH%"

if not exist "%~dp0app\dados\hoje.json" (
  echo Ainda nao tem noticias. Buscando agora...
  if not exist node_modules call npm install --no-fund --no-audit >nul
  node coletar.js
)
start "" http://localhost:8080
node servidor.js
pause
