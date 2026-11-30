# Registro de cambios

## 1.3.5 — 2026-11-28
- Animaciones de entrada suaves para gráficos de dona, barras, líneas y minigráficas, incluidas las barras diarias del Resumen.
- Se conserva la opción para desactivar movimiento y la apertura propia de Ledger.
- Se escapan las etiquetas SVG para impedir que texto de datos importados se convierta en marcado activo.
- Windows: https://github.com/koluvacorp/koluva-ledger/releases/download/ledger-v1.3.5/KoluvaLedger-1.3.5-Windows-x64-Setup.exe
- Android: https://github.com/koluvacorp/koluva-ledger/releases/download/ledger-v1.3.5/KoluvaLedger-1.3.5-Android.apk
- iPhone (PWA, se actualiza al abrir): https://koluva.com/ledger/app/
- El generador PWA conserva las animaciones web visibles y recalcula la caché del service worker desde cada build.
- Verificación: suite 24/24; NSIS y APK compilaron; manifiesto y enlaces verificados; cinco releases conservadas.
