@echo off
rem Double-click this file to open both 3D demos in your browser. Close the two black windows to stop them.
cd /d "%~dp0"
start "demo-business" cmd /k npm run dev -- demo-business
start "demo-portfolio" cmd /k npm run dev -- demo-portfolio
