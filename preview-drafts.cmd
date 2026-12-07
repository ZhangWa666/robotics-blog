@echo off
cd /d "%~dp0"
node scripts/hugo.mjs server --buildDrafts --environment drafts --bind 127.0.0.1 --port 1314 --destination .tools/draft-preview
pause
