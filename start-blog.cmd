@echo off
cd /d "%~dp0"
node scripts/hugo.mjs server --bind 127.0.0.1 --port 1313 --destination .tools/preview
pause
