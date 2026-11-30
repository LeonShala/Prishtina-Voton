@echo off
chcp 65001 >nul
title Prishtina Voton - Nisja
cd /d "%~dp0"
echo.
echo  ==========================================
echo     PRISHTINA VOTON - duke nisur projektin
echo  ==========================================
echo.
echo  [1/3] Blockchain-i lokal (Hardhat)...
start "1 - Blockchain (MOS E MBYLL)" cmd /k "cd /d %~dp0contracts && call npm run node"
timeout /t 12 /nobreak >nul
echo  [2/3] Publikimi i kontrates + rikthimi i banoreve ne blockchain + backend-i...
start "2 - Kontrata dhe Backend (MOS E MBYLL)" cmd /k "cd /d %~dp0contracts && call npm run deploy:local && cd /d %~dp0backend && call npm run sync && call npm run dev"
timeout /t 20 /nobreak >nul
echo  [3/3] Faqja web (frontend)...
start "3 - Frontend (MOS E MBYLL)" cmd /k "cd /d %~dp0frontend && call npm run dev"
timeout /t 8 /nobreak >nul
start http://localhost:5173
echo.
echo  Gati! Faqja u hap ne http://localhost:5173
echo  Tri dritaret e zeza duhet te mbeten te hapura gjate gjithe kohes.
echo  Per ta ndalur projektin, mbylli ato tri dritare.
echo.
echo  KUJDES: ne MetaMask hap Settings / Advanced / Clear activity tab data
echo  (blockchain-i filloi nga zero, keshtu qe historia e vjeter duhet fshire)
echo.
pause
