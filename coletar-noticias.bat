@echo off
chcp 65001 >nul
title Jornal - Coletar noticias
cd /d "%~dp0motor"
set "PATH=%~dp0ferramentas\node;%PATH%"

echo Buscando as noticias nas fontes... (leva uns 30 segundos)
if not exist node_modules (
  echo Primeira vez: preparando o Motor...
  call npm install --no-fund --no-audit >nul
)
node coletar.js
echo Buscando os numeros do mercado...
node mercado.js
if errorlevel 1 (
  echo.
  echo Deu erro. Tire um print desta tela e mande pro Claude.
)
pause
