@echo off
chcp 65001 >nul
title Gerar APK do Jornal Mundial
cd /d "%~dp0"
set "PATH=%~dp0ferramentas\gh\bin;%PATH%"

echo.
echo  Pedindo pro robo do GitHub montar o app Android (APK)...
echo  (So precisa disso se mudar icone ou nome. Noticias e visual atualizam sozinhos.)
echo.
gh workflow run apk.yml --repo vitorccosta/jornal || goto erro
timeout /t 8 >nul
for /f %%i in ('gh run list --repo vitorccosta/jornal --workflow apk.yml --limit 1 --json databaseId -q ".[0].databaseId"') do set RUN=%%i
echo  Montando... leva uns 5 minutos. Pode deixar essa janela aberta.
gh run watch %RUN% --repo vitorccosta/jornal --exit-status >nul || goto erro

echo.
echo  PRONTO! Link pra baixar e instalar no Android:
echo  https://github.com/vitorccosta/jornal/releases/download/apk/jornal.apk
echo.
pause
exit /b 0

:erro
echo.
echo  Deu erro. Veja em: https://github.com/vitorccosta/jornal/actions
pause
exit /b 1
