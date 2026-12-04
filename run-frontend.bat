@echo off
cd /d "%~dp0Frontend"
python -m http.server 3000
