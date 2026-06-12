# Mi App Personal

App para gestionar gimnasio, finanzas mensuales e inversiones. Por ahora está activo el módulo **Gimnasio**; los otros dos son placeholders.

## Cómo publicarla en GitHub Pages

1. Subí todos estos archivos a tu repo (mantené la estructura de carpetas: `index.html`, `css/`, `js/`, `gimnasio/`, `finanzas/`, `inversiones/`).
2. En GitHub: **Settings → Pages → Source**, elegí la rama (ej. `main`) y carpeta `/ (root)`.
3. Guardá. En 1-2 minutos la app va a estar en `https://<tu-usuario>.github.io/<nombre-repo>/`.

## Cómo funciona el guardado de datos

Los datos (rutina, registros, etc.) se guardan en el **localStorage del navegador** donde uses la app. Esto significa:

- Si entrás desde el celu y desde la PC, son datos separados.
- Si borrás el caché del navegador, perdés los datos.

Por eso cada módulo tiene botones de **Exportar backup** (descarga un `.json` con todo) e **Importar backup** (carga ese `.json`). Recomendación: exportá cada tanto y guardá ese archivo en el repo (carpeta `backups/`) o en tu Drive.

## Módulo Gimnasio

- **Rutina**: definí tus días de entrenamiento (ej. "Día A - Pecho/Tríceps") y los ejercicios de cada uno, con series y reps objetivo.
- **Registro de hoy**: elegí fecha y día de rutina, marcá si fuiste, y cargá el peso usado en cada serie.
- **Historial / Asistencia**: ves cuántos días asististe por semana y el detalle de cada sesión.

## Próximos pasos

- Módulo de gestión económica mensual (presupuesto por categoría, gastos).
- Módulo de inversiones (registro de compra/venta, cotización en vivo, conexión futura con Cocos Capital).
