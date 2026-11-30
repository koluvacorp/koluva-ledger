# Validación de Koluva Ledger 1.3.5 (28-11-2026)

**Verificado automáticamente**
- `npm test`: 23/23; incluye movimiento de dona, barras, línea, minigráfica y gráfico diario; modo de animación desactivado/reducido; escape de etiquetas SVG.
- `node --check` en los JavaScript editados.
- Windows NSIS x64 compilado. `app.asar/package.json` y el ASAR extraído del EXE dicen 1.3.5. Los archivos `www/js/charts.js`, `www/js/plus.js`, `www/css/app.css` y `www/js/config.js` del ASAR coinciden byte a byte con la fuente.
- Android `assembleRelease` compiló; `output-metadata.json` indica `versionCode 10305` y `versionName 1.3.5`; APK firmado y verificado con la misma huella de certificado RSA que 1.3.4.
- El APK contiene `charts.js`, `plus.js` y `app.css` vigentes byte a byte desde `android/app/src/main/assets/public`.

**Publicación verificada**
- Release `ledger-v1.3.5` y canal `ledger-stable` publicados. El manifiesto remoto v1.3.5 tiene firma ECDSA válida con la clave pública incluida en Ledger y notas es/en/pt/fr.
- Simulación del verificador del actualizador usando versión cliente 1.3.4: respuesta `available` con 1.3.5 y firma válida.
- Instalador Windows: 121.523.510 bytes, SHA-256 `0d99ab6902cab522af14826046595ca3c31bbc31a12ec3d8eac6e677e386081d`; APK Android: 3.563.381 bytes, SHA-256 `1cd5cf4adfcb13b2ddb31a8dab6b5274d78ac146b25b660545e4bc324ad5815e`.
- Descargas y canal responden HTTP 200 con tamaños correctos. La retención deja exactamente 1.3.5, 1.3.4, 1.3.3, 1.3.2 y 1.3.1; los tags de versiones antiguas se preservaron.
- No se usó la pantalla del propietario ni se hizo prueba visual/manual de actualización o instalación en dispositivo físico. Windows no tiene firma Authenticode; SmartScreen puede mostrar un aviso.

## PWA iPhone 1.3.5 (2026-11-30)
- Actualizada desde la fuente `www/` con `node tools/build-pwa.cjs`; caché nueva `koluva-ledger-pwa-1.3.5-e569efe522f1`. El generador conserva las animaciones web visibles aunque el sistema pida reducir movimiento y mantiene el ajuste manual para desactivarlas.
- Prueba nueva de construcción PWA; suite actual 24/24. `sw.js` y `pwa.js` pasan `node --check`; manifiesto, rutas y recursos compartidos verificados.
- Publicación: commit `c694288` en `koluvacorp/koluvacorp`; Workers Builds de `main` terminó correctamente. `/ledger/app/`, `/sw.js`, CSS, configuración y manifest responden HTTP 200; `config.js` informa 1.3.5.
- Enlace iPhone: https://koluva.com/ledger/app/ (Safari → Compartir → Agregar a pantalla de inicio; se actualiza al abrir).
- No se probó manualmente en iPhone. El check del PR falló sin exponer una causa en el resumen; el despliegue de `main` sí pasó y la PWA nueva quedó verificada en producción.

# Validación de Koluva Ledger 1.0.0 (18-11-2026)

**Verificado automáticamente**
- `npm test`: 16 pruebas (saldos, transferencias multimoneda, presupuesto con arrastre, recurrencias, pronóstico, gasto diario seguro, deudas, compartidos, salud, suscripciones, CSV, copia cifrada, firma del actualizador, textos es/en/pt/fr completos).
- Interfaz en navegador (Chromium): las 10 páginas y las 4 pestañas de Pronóstico renderizan sin errores; formulario de movimiento (gasto, transferencia con moneda distinta), borrado con deshacer, aportes a metas, pago de deuda, gasto compartido, PIN (error + acierto), cambio de idioma, copia cifrada ida y vuelta, apertura animada, móvil 375 px y escritorio.
- Windows (Electron): arranca con sandbox/contextIsolation, puente `ledgerHost` expuesto, escritura de datos, comprobación de canal (404 → «sin versiones»), `openExternal` rechaza dominios no permitidos.
- Android: compila `assembleRelease` firmado.

**No comprobado (requiere dispositivo o cuenta)**
- Instalación y uso en un Android físico: permisos de notificaciones, alarmas, instalación de APK desde la app, selector de archivos, compartir.
- Instalación limpia del instalador en otra PC y comportamiento de SmartScreen (sin firma Authenticode).
- Accesibilidad con Narrador/TalkBack, impresión.
- Actualización de punta a punta (necesita una versión posterior publicada).
