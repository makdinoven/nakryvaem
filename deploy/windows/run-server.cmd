@echo off
rem Запуск сервера с автоперезапуском при падении. Лог: data\server.log
cd /d "%~dp0\..\.."
if not exist data mkdir data
:loop
node server.js >> data\server.log 2>&1
timeout /t 5 /nobreak >nul
goto loop
