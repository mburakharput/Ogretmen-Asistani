@echo off
setlocal
cd /d "%~dp0"
title Ogretmen Asistani - Yerel Baslatma

echo ==========================================
echo    Ogretmen Asistani - Yerel Baslatma
 echo ==========================================
echo.
if not exist "package.json" (
  echo HATA: package.json bulunamadi.
  echo BAT dosyasi proje ana klasorunde olmali.
  goto :error
)
where node >nul 2>&1
if errorlevel 1 (
  echo HATA: Node.js bulunamadi. https://nodejs.org/
  goto :error
)
where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo HATA: npm bulunamadi. Node.js kurulumunu kontrol edin.
  goto :error
)
echo.
echo Yerel veritabani modu aktif (%APPDATA%\OgretmenAsistani\).
echo Bulut hesabi veya .env.local gerekmez.
if not exist "node_modules\next\package.json" (
  echo.
  echo Paketler kuruluyor. Ilk calistirmada internet gereklidir...
  call npm ci
  if errorlevel 1 (
    echo HATA: npm ci basarisiz oldu.
    goto :error
  )
)
if not exist ".next\BUILD_ID" (
  echo.
  echo Ilk calistirma icin hizli surum derleniyor...
  call npm run build
  if errorlevel 1 (
    echo HATA: Derleme basarisiz oldu.
    goto :error
  )
)
echo.
echo Yerel uygulama hizli modda baslatiliyor...
echo Tarayici otomatik acilacak: http://localhost:3000
echo Kapatmak icin bu pencerede Ctrl+C tuslarina basin.
echo.
start "" "http://localhost:3000"
call npm run start
if errorlevel 1 (
  echo HATA: Sunucu kapandi veya baslatilamadi.
  goto :error
)
:end
endlocal
exit /b 0
:error
echo.
echo Hata ayrintilarini inceleyin. Pencereyi kapatmak icin bir tusa basin.
pause >nul
endlocal
exit /b 1
