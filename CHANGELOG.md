# Registro de cambios

## 1.3.8 — 2026-12-12
- Modo rendimiento en Ajustes (es/en/pt/fr) y errores inesperados visibles.

## 1.3.7 — 2026-12-09
- Correcciones de auditoría: «podés gastar hoy», monedas, recurrentes, ids importados (inyección de HTML), avisos y widget. Botón Duplicar.
- Windows: https://github.com/koluvacorp/koluva-ledger/releases/download/ledger-v1.3.7/KoluvaLedger-1.3.7-Windows-x64-Setup.exe
- Android: https://github.com/koluvacorp/koluva-ledger/releases/download/ledger-v1.3.7/KoluvaLedger-1.3.7-Android.apk
- PWA iPhone: pendiente, sigue en 1.3.5.
- Verificación: suite 39/39.

## 1.3.6 — 2026-12-07
- Correcciones de auditoría: bloqueo por PIN, importación CSV (fechas, miles, tipos), monedas sin asumir 1:1, pausa de recurrentes, borrado total, copia opcional antes de importar y recordatorios Android.
- Windows: https://github.com/koluvacorp/koluva-ledger/releases/download/ledger-v1.3.6/KoluvaLedger-1.3.6-Windows-x64-Setup.exe
- Android: https://github.com/koluvacorp/koluva-ledger/releases/download/ledger-v1.3.6/KoluvaLedger-1.3.6-Android.apk
- PWA iPhone: pendiente, sigue en 1.3.5.
- Verificación: suite 33/33; NSIS y APK compilados; APK con el mismo certificado que 1.3.5.

## 1.3.5 — 2026-11-28
- Animaciones de entrada suaves para gráficos de dona, barras, líneas y minigráficas, incluidas las barras diarias del Resumen.
- Se conserva la opción para desactivar movimiento y la apertura propia de Ledger.
- Se escapan las etiquetas SVG para impedir que texto de datos importados se convierta en marcado activo.
- Windows: https://github.com/koluvacorp/koluva-ledger/releases/download/ledger-v1.3.5/KoluvaLedger-1.3.5-Windows-x64-Setup.exe
- Android: https://github.com/koluvacorp/koluva-ledger/releases/download/ledger-v1.3.5/KoluvaLedger-1.3.5-Android.apk
- iPhone (PWA, se actualiza al abrir): https://koluva.com/ledger/app/
- El generador PWA conserva las animaciones web visibles y recalcula la caché del service worker desde cada build.
- Verificación: suite 24/24; NSIS y APK compilaron; manifiesto y enlaces verificados; cinco releases conservadas.
