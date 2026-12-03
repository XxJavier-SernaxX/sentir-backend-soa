@echo off
title Servidor SOA Publico (Internet) - Ecosistema SENTIR
echo =========================================================================
echo       INICIANDO BACKEND SOA CON SALIDA A INTERNET (URL PUBLICA)
echo =========================================================================
echo.
echo 1. Iniciando servidor Node.js en puerto 3000...
start "Servidor Backend SOA" cmd /k "node server.js"

timeout /t 2 >nul

echo 2. Abriendo tunel publico con LocalTunnel (HTTPS)...
echo.
echo -------------------------------------------------------------------------
echo Dale la URL HTTPS que aparezca abajo al equipo de Android (Topicos)
echo Podran conectarse desde sus celulares reales o emuladores sin estar en localhost!
echo -------------------------------------------------------------------------
echo.
npx localtunnel --port 3000
pause
