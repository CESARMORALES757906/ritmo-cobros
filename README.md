# Ritmo · App para estudios de baile (demo)

App para los dueños de un estudio: asistencia con **saldo de clases**, quién debe (de hoy y de antes, con desglose),
**horario y reporte de instructores**, **inventario** de bebidas y productos con ventas, y reportes en Excel/PDF.
Los datos viven en un servidor (los dos dueños ven lo mismo desde cualquier lado) y la app **funciona sin internet**:
guarda los cambios en el celular y los sube cuando vuelve la conexión.

- Precios editables en Ajustes: clase suelta ($30) y semana (5 clases por $130). El saldo no caduca y se gasta como quieran.
- Al buscar a la alumna se anota su clase y lo que compre (bebidas, ropa) en la misma hoja: paga ahora o después, todo junto. "Comprar" = solo productos.
- El dinero se maneja como un solo total (sin efectivo/transferencia), por petición del cliente.
- Si una alumna viene sin saldo queda debiendo; aparece en "Cobrar al final de la clase".
- Instructores: horario semanal y cuántas alumnas tuvo cada uno (día/semana/mes).
- Inventario: bebidas y productos (nombre, precio, cantidad), entradas de mercancía y ventas que suman a los reportes.
- Excel completo (9 hojas). En Android, Chrome no deja compartir Excel: ahí aparece "Enviar PDF" y "Descargar Excel".
- Cada dueño tiene su usuario y contraseña. El servidor guarda una copia diaria de la base (14 días).

## Cómo está hecho

| Parte | Qué es |
|---|---|
| `public/` | La app (HTML/CSS/JS sin compilación, PWA instalable) |
| `public/js/store.js` | Estado: cada cambio es una operación; base del servidor + pendientes del celular (IndexedDB) |
| `public/js/sync.js` | Inicio de sesión y sincronización con el servidor |
| `public/js/reports.js`, `excel.js`, `pdf.js` | Cálculos, Excel ([ExcelJS](https://github.com/exceljs/exceljs), MIT) y PDF ([jsPDF](https://github.com/parallax/jsPDF), MIT) |
| `server/server.js` | Servidor Node 24 sin dependencias: sirve la app y la API (`/api/login`, `/api/sync`, `/api/respaldo`) |
| `server/db.js` | SQLite integrado de Node (`node:sqlite`): usuarios, sesiones, operaciones y respaldos |
| `server/usuarios.js` | Alta/baja de cuentas de los dueños |

## Servidor

```bash
docker compose up -d --build            # arranca (usa la red "proxy" de Caddy, datos en ./data)
docker exec ritmo node server/usuarios.js agregar <usuario> "<Nombre>"   # crea cuenta (muestra la contraseña)
docker exec ritmo node server/usuarios.js contrasena <usuario>           # contraseña nueva
docker exec ritmo node server/usuarios.js lista
```

Caddy (HTTPS):

```
ritmo.tudominio.com {
	encode gzip
	reverse_proxy ritmo:3000
}
```

**Mudar a otro servidor:** copiar la carpeta (incluida `data/`), `docker compose up -d --build` y apuntar el dominio.
Toda la información está en `data/ritmo.db`.

Para publicar una versión nueva de la app: `node tools/bump.js X.Y.Z` (los celulares se actualizan solos).
Prueba local: `PORT=8787 DATA_DIR=./data node server/server.js`.

La raíz del repo (`index.html`, `sw.js`) solo redirige el link viejo de GitHub Pages a la dirección nueva.
