// Versión y archivos de la app (los usa la página y el service worker).
// Para publicar una versión nueva usa:  node tools/bump.js <versión>  (cambia aquí y en sw.js)
self.APP_VERSION = '0.2.0';
self.APP_ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/config.js',
  'js/util.js',
  'js/store.js',
  'js/sync.js',
  'js/seed.js',
  'js/reports.js',
  'js/charts.js',
  'js/excel.js',
  'js/pdf.js',
  'js/app.js',
  'vendor/exceljs.min.js',
  'vendor/jspdf.umd.min.js',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
];
