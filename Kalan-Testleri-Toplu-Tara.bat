@echo off
setlocal
cd /d "%~dp0"
set "ROOT=%CD%"
if not exist "%ROOT%\package.json" (
  echo [HATA] BAT ve PS1 dosyalarini Ogretmen Asistani kaynak kokune koyun.
  pause
  exit /b 2
)
if not exist "%ROOT%\Kalan-Testleri-Toplu-Tara.ps1" (
  echo [HATA] Kalan-Testleri-Toplu-Tara.ps1 bulunamadi.
  pause
  exit /b 2
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%ROOT%\Kalan-Testleri-Toplu-Tara.ps1" %*
set "RESULT=%ERRORLEVEL%"
echo.
if "%RESULT%"=="0" (echo [BASARILI] 70 ve sonrasi testler gecti; ilk 69 asama ATLANDI.) else (echo [BASARISIZ] Toplu test taramasi cikis kodu: %RESULT%)
echo Rapor klasoru: "%ROOT%\test-sonuclari"
echo.
pause
exit /b %RESULT%
