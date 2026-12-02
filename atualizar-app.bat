@echo off
chcp 65001 >nul
title Jornal - Publicar mudancas
cd /d "%~dp0"
set "PATH=%~dp0ferramentas\gh\bin;%PATH%"

echo Publicando as mudancas do app pra todo mundo...
echo.
rem As noticias quem atualiza e o robo do GitHub. As do PC sao so teste: descarta antes de enviar.
git checkout -- app/dados motor/cache 2>nul
git clean -fdq app/dados 2>nul

git add -A
git diff --cached --quiet && (
  echo Nenhuma mudanca pra publicar. Buscando a versao mais nova...
  git pull -q --rebase
  goto fim
)
git commit -q -m "Mudancas do app (%date% %time:~0,5%)"
git pull -q --rebase
git push -q
if errorlevel 1 (
  echo.
  echo Deu erro ao enviar. Tire um print desta tela e mande pro Claude.
  goto fim
)
echo Pronto! Em 1 ou 2 minutos o site novo estara no ar:
echo https://vitorccosta.github.io/jornal/

:fim
echo.
pause
