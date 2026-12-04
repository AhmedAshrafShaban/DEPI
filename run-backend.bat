@echo off
cd /d "%~dp0Backend\src\EduHub.Api"
dotnet run --launch-profile http
