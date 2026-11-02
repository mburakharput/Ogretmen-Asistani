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
if not exist ".env.local" (
  echo.
  echo UYARI: .env.local bulunamadi.
  echo Supabase ayarlari olmadan oturum acma calismayabilir.
  echo.
  choice /C ED /N /M "Yine de devam et? [E]vet / [D]ur: "
  if errorlevel 2 goto :end
)
if not exist "node_modules\next\package.json" (
  echo.
  echo Paketler kuruluyor. Ilk calistirmada internet gereklidir...
  call npm ci
  if errorlevel 1 (
    echo HATA: npm ci basarisiz oldu.
    goto :error
  )
)
echo.
echo Yerel uygulama baslatiliyor.
echo Sunucu hazir olunca http://localhost:3000 adresini acin.
echo Kapatmak icin bu pencerede Ctrl+C tuslarina basin.
echo.
call npm run dev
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
