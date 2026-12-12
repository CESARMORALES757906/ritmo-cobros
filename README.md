# Ritmo · Cobros de clase (demo)

App web para maestras que cobran **por clase**: buscas a la alumna con 2 letras, cobras en 2 toques y la app lleva las cuentas sola.

- 🔎 Buscador con sugerencias, sin importar acentos. Si la alumna es nueva, la terminas de escribir y se agrega.
- 💸 Cobro con monto sugerido, efectivo o transferencia, y "me lo paga después" (deudas).
- 💤 Las alumnas que llevan 30 días sin venir se **archivan**, no se borran, para que los reportes no cambien.
- 📊 Reportes por día, semana y mes: ingresos, gastos, ganancia, asistencias, formas de pago y las que más vienen.
- 📗 Excel de finanzas con formato: resumen por mes, semanas, días, gastos, movimientos y por cobrar.
- 📲 Instalable en Android e iPhone, **funciona sin internet** y los datos se quedan en el celular.

Incluye **datos de ejemplo** (alumnas inventadas) para la demostración.

## Para desarrolladores

Sitio estático sin compilación. Al publicar cambios, sube `APP_VERSION` en `js/config.js`.

| Archivo | Qué hace |
|---|---|
| `js/store.js` | Datos (localStorage) y buscador |
| `js/reports.js` | Cálculos de ingresos, gastos y asistencias |
| `js/charts.js` | Gráfica de barras SVG |
| `js/excel.js` | Excel con formato ([ExcelJS](https://github.com/exceljs/exceljs), MIT) |
| `js/seed.js` | Datos de ejemplo |
| `js/app.js` | Pantallas |

Íconos: `node tools/make-icons.js`.
