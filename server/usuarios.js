// Administrar las cuentas de los dueños (se corre en el servidor).
//   node server/usuarios.js lista
//   node server/usuarios.js agregar <usuario> "<Nombre visible>" [contraseña]
//   node server/usuarios.js contrasena <usuario> [contraseña]      (cierra sus sesiones abiertas)
//   node server/usuarios.js quitar <usuario>
//   node server/usuarios.js rol <usuario> <owner|support|user>
// Si no das contraseña se inventa una segura y se muestra una sola vez.
'use strict';
const crypto = require('node:crypto');
const { users } = require('./db');

const [cmd, user, a, b] = process.argv.slice(2);
const gen = () => {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  const pick = () => Array.from(crypto.randomBytes(4), (x) => abc[x % abc.length]).join('');
  return `${pick()}-${pick()}-${pick()}`;
};
const ok = (pw) => { if (pw.length < 8) { console.error('La contraseña debe tener al menos 8 caracteres.'); process.exit(1); } return pw; };

if (cmd === 'lista') {
  console.table(users.list());
} else if (cmd === 'agregar' && user && a) {
  if (!/^[a-z0-9._-]{3,30}$/i.test(user)) { console.error('Usuario: 3 a 30 letras/números, sin espacios.'); process.exit(1); }
  if (users.byName(user)) { console.error('Ese usuario ya existe.'); process.exit(1); }
  const pw = ok(b || gen());
  users.add(user, a, pw);
  console.log(`Listo. Usuario: ${user.toLowerCase()}  Contraseña: ${pw}`);
} else if (cmd === 'contrasena' && user) {
  const pw = ok(a || gen());
  if (!users.setPassword(user, pw)) { console.error('No existe ese usuario.'); process.exit(1); }
  console.log(`Listo. Usuario: ${user.toLowerCase()}  Contraseña nueva: ${pw}`);
} else if (cmd === 'quitar' && user) {
  console.log(users.remove(user) ? 'Usuario quitado.' : 'No existe ese usuario.');
} else if (cmd === 'rol' && user && ['owner', 'support', 'user'].includes(a)) {
  console.log(users.setRole(user, a) ? `Listo: ${user.toLowerCase()} ahora es ${a}.` : 'No existe ese usuario.');
} else {
  console.log('Uso:\n  node server/usuarios.js lista\n  node server/usuarios.js agregar <usuario> "<Nombre>" [contraseña]\n  node server/usuarios.js contrasena <usuario> [contraseña]\n  node server/usuarios.js quitar <usuario>\n  node server/usuarios.js rol <usuario> <owner|support|user>');
}
