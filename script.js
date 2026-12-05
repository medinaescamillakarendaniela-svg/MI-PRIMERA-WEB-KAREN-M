// =====================================================
//  UTILIDADES
// =====================================================
const $ = id => document.getElementById(id);
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const guardar = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = t => { const d = document.createElement('div'); d.textContent = t ?? ''; return d.innerHTML; };

function aviso(id, texto, ok = false) {
  const el = $(id);
  const full = el.classList.contains('full') ? ' full' : '';
  el.textContent = texto;
  el.className = 'mensaje' + full + (texto ? (ok ? ' ok' : ' error') : '');
}

// =====================================================
//  MÓDULOS Y PREGUNTAS INICIALES
// =====================================================
const MODULOS = {
  ingles: '🇬🇧 Inglés',
  matematicas: '🔢 Matemáticas',
  sociales: '🌎 Sociales',
  lenguaje: '📖 Lenguaje'
};

// [módulo, pregunta, opciones, posición de la correcta (empieza en 0)]
const PREGUNTAS_INICIALES = [
  ['ingles', '¿Cómo se dice "gato" en inglés?', ['Dog', 'Cat', 'Bird', 'Fish'], 1],
  ['ingles', '¿Qué significa "Red"?', ['Azul', 'Verde', 'Rojo', 'Amarillo'], 2],
  ['ingles', '¿Qué número es "Five"?', ['3', '5', '7', '9'], 1],
  ['ingles', '¿Qué significa "Good morning"?', ['Buenas noches', 'Buenas tardes', 'Adiós', 'Buenos días'], 3],

  ['matematicas', '¿Cuánto es 7 + 5?', ['10', '11', '12', '13'], 2],
  ['matematicas', '¿Cuánto es 9 × 3?', ['27', '24', '21', '30'], 0],
  ['matematicas', '¿Cuánto es 20 ÷ 4?', ['4', '5', '6', '8'], 1],
  ['matematicas', '¿Cuánto es 15 − 8?', ['6', '8', '9', '7'], 3],

  ['sociales', '¿Cuál es la capital de Colombia?', ['Medellín', 'Bogotá', 'Cali', 'Cartagena'], 1],
  ['sociales', '¿Cuáles son los colores de la bandera de Colombia?', ['Amarillo, azul y rojo', 'Verde, blanco y rojo', 'Azul, blanco y negro', 'Rojo y blanco'], 0],
  ['sociales', '¿Cuántos departamentos tiene Colombia?', ['28', '30', '32', '35'], 2],
  ['sociales', '¿Cuál es el río más importante de Colombia?', ['Amazonas', 'Magdalena', 'Orinoco', 'Cauca'], 1],

  ['lenguaje', '¿Cuál es un sinónimo de "feliz"?', ['Triste', 'Enojado', 'Contento', 'Cansado'], 2],
  ['lenguaje', '¿Cuál es el plural de "lápiz"?', ['Lápizes', 'Lápices', 'Lápis', 'Lápizs'], 1],
  ['lenguaje', '¿Cuál es el antónimo de "grande"?', ['Enorme', 'Alto', 'Largo', 'Pequeño'], 3],
  ['lenguaje', '¿Cuál de estas palabras es un sustantivo?', ['Correr', 'Mesa', 'Rápido', 'Bonito'], 1]
].map((q, i) => ({ id: i + 1, modulo: q[0], p: q[1], o: q[2], r: q[3] }));

// =====================================================
//  DATOS (se guardan en el navegador)
// =====================================================
let usuarios = leer('lp_usuarios', null);
let cursos = leer('lp_cursos', null);
let inscripciones = leer('lp_inscripciones', []);
let preguntas = leer('lp_preguntas', null);
let sesion = null;

if (!usuarios) {
  usuarios = [
    { id: 1, nombre: 'Administrador', correo: 'admin@learnplaying.com', clave: 'admin123', rol: 'administrador', extra: '' },
    { id: 2, nombre: 'English Kids', correo: 'empresa@demo.com', clave: '123456', rol: 'empresa', extra: '900123456-1' }
  ];
}
if (!cursos) {
  cursos = [
    { id: 1, titulo: 'Inglés básico: colores y números', materia: 'Inglés', nivel: 'Básico', descripcion: 'Aprende vocabulario básico jugando.', empresaId: 2 },
    { id: 2, titulo: 'Tablas de multiplicar jugando', materia: 'Matemáticas', nivel: 'Básico', descripcion: 'Practica las tablas con retos de tiempo.', empresaId: 2 }
  ];
}
if (!preguntas) preguntas = PREGUNTAS_INICIALES;

function persistir() {
  guardar('lp_usuarios', usuarios);
  guardar('lp_cursos', cursos);
  guardar('lp_inscripciones', inscripciones);
  guardar('lp_preguntas', preguntas);
}
persistir();

const nombreEmpresa = id => (usuarios.find(u => u.id === id) || { nombre: 'Empresa eliminada' }).nombre;
const totalInscritos = id => inscripciones.filter(i => i.cursoId === id).length;

// =====================================================
//  PUNTOS Y MEJORES RESULTADOS (por usuario)
// =====================================================
const claveUsuario = () => (sesion ? 'u' + sesion.id : 'invitado');
const getPuntos = () => leer('lp_puntos', {})[claveUsuario()] || 0;
const getMejores = () => leer('lp_mejores', {})[claveUsuario()] || {};

function sumarPuntos(n) {
  const t = leer('lp_puntos', {});
  t[claveUsuario()] = (t[claveUsuario()] || 0) + n;
  guardar('lp_puntos', t);
}

function guardarMejor(modulo, aciertos) {
  const t = leer('lp_mejores', {});
  t[claveUsuario()] = t[claveUsuario()] || {};
  if (t[claveUsuario()][modulo] === undefined || aciertos > t[claveUsuario()][modulo]) {
    t[claveUsuario()][modulo] = aciertos;
    guardar('lp_mejores', t);
  }
}

function actualizarPuntos() {
  $('puntosTotales').textContent = getPuntos();
  $('statPuntos').textContent = getPuntos();
}

function actualizarMejores() {
  const m = getMejores();
  Object.keys(MODULOS).forEach(k => {
    $('mejor-' + k).textContent = m[k] !== undefined ? '🏆 Mejor: ' + m[k] + ' aciertos' : 'Sin jugar aún';
  });
}

// =====================================================
//  JUEGO DE PREGUNTAS
// =====================================================
let moduloActual = null;
let listaJuego = [];
let indice = 0;
let aciertos = 0;

function abrirJuego(clave) {
  listaJuego = preguntas.filter(q => q.modulo === clave);
  if (listaJuego.length === 0) { alert('Este módulo todavía no tiene preguntas.'); return; }

  moduloActual = clave;
  indice = 0;
  aciertos = 0;
  $('juegoTitulo').textContent = MODULOS[clave];
  $('resultado').classList.add('oculto');
  $('juego').classList.remove('oculto');
  $('modal').classList.add('activo');
  mostrarPregunta();
}

function mostrarPregunta() {
  const actual = listaJuego[indice];

  $('juegoContador').textContent = 'Pregunta ' + (indice + 1) + ' de ' + listaJuego.length;
  $('barraProgreso').style.width = (indice / listaJuego.length) * 100 + '%';
  $('pregunta').textContent = actual.p;
  $('mensaje').textContent = '';
  $('btnSiguiente').classList.add('oculto');
  $('opciones').innerHTML = '';

  actual.o.forEach((texto, i) => {
    const boton = document.createElement('button');
    boton.className = 'opcion';
    boton.textContent = texto;
    boton.addEventListener('click', () => elegir(i));
    $('opciones').appendChild(boton);
  });
}

function elegir(i) {
  const correcta = listaJuego[indice].r;
  const botones = $('opciones').querySelectorAll('.opcion');

  botones.forEach(b => b.disabled = true);
  botones[correcta].classList.add('correcta');

  if (i === correcta) {
    aciertos++;
    $('mensaje').textContent = '🎉 ¡Muy bien!';
    $('mensaje').style.color = '#16a34a';
  } else {
    botones[i].classList.add('incorrecta');
    $('mensaje').textContent = '😅 ¡Casi! La respuesta correcta está en verde.';
    $('mensaje').style.color = '#dc2626';
  }

  $('btnSiguiente').textContent = (indice === listaJuego.length - 1) ? 'Ver resultado ➜' : 'Siguiente ➜';
  $('btnSiguiente').classList.remove('oculto');
}

$('btnSiguiente').addEventListener('click', () => {
  indice++;
  if (indice < listaJuego.length) mostrarPregunta();
  else terminarJuego();
});

function terminarJuego() {
  const total = listaJuego.length;
  const ganados = aciertos * 10;

  sumarPuntos(ganados);
  guardarMejor(moduloActual, aciertos);

  let emoji = '💪', titulo = '¡Sigue practicando!';
  if (aciertos === total) { emoji = '🏆'; titulo = '¡Perfecto, eres un campeón!'; }
  else if (aciertos >= total / 2) { emoji = '🌟'; titulo = '¡Buen trabajo!'; }

  $('resEmoji').textContent = emoji;
  $('resTitulo').textContent = titulo;
  $('resTexto').textContent = 'Acertaste ' + aciertos + ' de ' + total + ' preguntas y ganaste ' + ganados + ' puntos ⭐'
    + (sesion ? '' : ' Regístrate para guardar tu progreso en tu cuenta.');

  $('barraProgreso').style.width = '100%';
  $('juego').classList.add('oculto');
  $('resultado').classList.remove('oculto');

  actualizarPuntos();
  actualizarMejores();
}

const cerrarJuego = () => $('modal').classList.remove('activo');

document.querySelectorAll('[data-modulo]').forEach(btn => {
  btn.addEventListener('click', () => abrirJuego(btn.dataset.modulo));
});
$('cerrarModal').addEventListener('click', cerrarJuego);
$('btnVolver').addEventListener('click', cerrarJuego);
$('btnRepetir').addEventListener('click', () => abrirJuego(moduloActual));
$('modal').addEventListener('click', e => { if (e.target === $('modal')) cerrarJuego(); });

// =====================================================
//  VISTAS
// =====================================================
function mostrarSitio() {
  $('sitioPublico').classList.remove('oculto');
  $('vistaPanel').classList.add('oculto');
}

function mostrarPanel() {
  if (!sesion) return;
  $('sitioPublico').classList.add('oculto');
  $('vistaPanel').classList.remove('oculto');
  $('vistaEstudiante').classList.toggle('oculto', sesion.rol !== 'estudiante');
  $('vistaEmpresa').classList.toggle('oculto', sesion.rol !== 'empresa');
  $('vistaAdmin').classList.toggle('oculto', sesion.rol !== 'administrador');
  refrescar();
  window.scrollTo(0, 0);
}

function actualizarBarra() {
  $('btnIngresar').classList.toggle('oculto', !!sesion);
  $('barraUsuario').classList.toggle('oculto', !sesion);
  if (sesion) {
    $('usuarioNombre').textContent = sesion.nombre;
    $('usuarioRol').textContent = sesion.rol;
  }
}

function refrescar() {
  renderPublico();
  if (!sesion) return;
  if (sesion.rol === 'estudiante') renderEstudiante();
  else if (sesion.rol === 'empresa') renderEmpresa();
  else renderAdmin();
}

function entrar(u) {
  sesion = u;
  sessionStorage.setItem('lp_sesion', u.id);
  cerrarAuth();
  actualizarBarra();
  actualizarPuntos();
  actualizarMejores();
  mostrarPanel();
}

function salir() {
  sesion = null;
  sessionStorage.removeItem('lp_sesion');
  actualizarBarra();
  actualizarPuntos();
  actualizarMejores();
  renderPublico();
  mostrarSitio();
  window.scrollTo(0, 0);
}

$('btnSalir').addEventListener('click', salir);
$('btnPanel').addEventListener('click', mostrarPanel);

// Los enlaces del menú siempre llevan al sitio público
document.querySelectorAll('[data-publico], .logo').forEach(a => {
  a.addEventListener('click', () => { mostrarSitio(); $('menu').classList.remove('abierto'); });
});

// =====================================================
//  INGRESO Y REGISTRO
// =====================================================
function cambiarTab(t) {
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('activa', b.dataset.tab === t));
  $('formLogin').classList.toggle('oculto', t !== 'login');
  $('formRegistro').classList.toggle('oculto', t !== 'registro');
}

function abrirAuth(tab = 'login') {
  cambiarTab(tab);
  aviso('msgLogin', '');
  aviso('msgRegistro', '');
  $('modalAuth').classList.add('activo');
}
function cerrarAuth() { $('modalAuth').classList.remove('activo'); }

document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => cambiarTab(b.dataset.tab)));
$('btnIngresar').addEventListener('click', () => abrirAuth('login'));
$('btnHeroRegistro').addEventListener('click', () => abrirAuth('registro'));
$('cerrarAuth').addEventListener('click', cerrarAuth);
$('modalAuth').addEventListener('click', e => { if (e.target === $('modalAuth')) cerrarAuth(); });

function ajustarRegistro() {
  const esEmpresa = $('regRol').value === 'empresa';
  $('regNombre').placeholder = esEmpresa ? 'Nombre de la empresa' : 'Nombre completo';
  $('regExtra').placeholder = esEmpresa ? 'NIT (Ej: 900123456-1)' : 'Grado o curso (Ej: 5° B)';
}
$('regRol').addEventListener('change', ajustarRegistro);

$('formLogin').addEventListener('submit', e => {
  e.preventDefault();
  const correo = $('loginCorreo').value.trim().toLowerCase();
  const clave = $('loginClave').value;
  const u = usuarios.find(x => x.correo === correo && x.clave === clave);

  if (!u) { aviso('msgLogin', 'Correo o contraseña incorrectos.'); return; }
  e.target.reset();
  entrar(u);
});

$('formRegistro').addEventListener('submit', e => {
  e.preventDefault();
  const correo = $('regCorreo').value.trim().toLowerCase();

  if (usuarios.some(u => u.correo === correo)) { aviso('msgRegistro', 'Ese correo ya está registrado.'); return; }

  const nuevo = {
    id: Date.now(),
    nombre: $('regNombre').value.trim(),
    correo,
    clave: $('regClave').value,
    rol: $('regRol').value,
    extra: $('regExtra').value.trim()
  };
  usuarios.push(nuevo);
  persistir();
  e.target.reset();
  ajustarRegistro();
  entrar(nuevo);
});

// =====================================================
//  CURSOS (tarjetas públicas y del estudiante)
// =====================================================
function tarjetaCurso(c, inscrito) {
  return `
    <article class="curso">
      <span class="tag">${esc(c.materia)} · ${esc(c.nivel)}</span>
      <h4>${esc(c.titulo)}</h4>
      <p>${esc(c.descripcion)}</p>
      <small>🏢 ${esc(nombreEmpresa(c.empresaId))}</small>
      <button class="btn btn-sm ${inscrito ? 'btn-borde' : ''}" data-accion="${inscrito ? 'salir-curso' : 'inscribir'}" data-id="${c.id}">
        ${inscrito ? 'Quitar de mis cursos' : 'Inscribirme'}
      </button>
    </article>`;
}

const misCursosIds = () =>
  sesion && sesion.rol === 'estudiante'
    ? inscripciones.filter(i => i.estudianteId === sesion.id).map(i => i.cursoId)
    : [];

function renderPublico() {
  const mios = misCursosIds();
  $('cursosPublicos').innerHTML = cursos.map(c => tarjetaCurso(c, mios.includes(c.id))).join('')
    || '<p class="vacio">Pronto habrá cursos disponibles.</p>';
}

function renderEstudiante() {
  $('saludoEstudiante').textContent = 'Hola, ' + sesion.nombre + ' 👋';
  const mios = misCursosIds();

  $('statPuntos').textContent = getPuntos();
  $('statMisCursos').textContent = mios.length;
  $('misCursos').innerHTML = cursos.filter(c => mios.includes(c.id)).map(c => tarjetaCurso(c, true)).join('')
    || '<p class="vacio">Aún no te has inscrito en ningún curso.</p>';
  $('cursosDisponibles').innerHTML = cursos.filter(c => !mios.includes(c.id)).map(c => tarjetaCurso(c, false)).join('')
    || '<p class="vacio">No hay más cursos disponibles.</p>';
}

// =====================================================
//  PANEL EMPRESA (CRUD de sus cursos)
// =====================================================
function renderEmpresa() {
  $('saludoEmpresa').textContent = '🏢 Panel de ' + sesion.nombre;
  const mios = cursos.filter(c => c.empresaId === sesion.id);

  $('tablaCursosEmpresa').innerHTML = mios.map(c => `
    <tr>
      <td>${esc(c.titulo)}</td>
      <td>${esc(c.materia)}</td>
      <td>${esc(c.nivel)}</td>
      <td>${totalInscritos(c.id)}</td>
      <td><div class="acciones">
        <button class="btn btn-azul btn-sm" data-accion="emp-editar" data-id="${c.id}">Editar</button>
        <button class="btn btn-rojo btn-sm" data-accion="emp-borrar" data-id="${c.id}">Eliminar</button>
      </div></td>
    </tr>`).join('') || '<tr><td colspan="5" class="vacio">Aún no has creado cursos</td></tr>';
}

function limpiarFormEmpresa() {
  $('formCursoEmpresa').reset();
  $('ceId').value = '';
  $('tituloFormEmpresa').textContent = 'Crear curso';
  $('btnGuardarCE').textContent = 'Guardar curso';
  $('btnCancelarCE').classList.add('oculto');
}

$('formCursoEmpresa').addEventListener('submit', e => {
  e.preventDefault();
  const datos = {
    titulo: $('ceTitulo').value.trim(),
    materia: $('ceMateria').value,
    nivel: $('ceNivel').value,
    descripcion: $('ceDescripcion').value.trim()
  };
  const id = Number($('ceId').value);

  if (id) {
    const c = cursos.find(x => x.id === id && x.empresaId === sesion.id);
    if (c) Object.assign(c, datos);
  } else {
    cursos.push({ id: Date.now(), empresaId: sesion.id, ...datos });
  }
  persistir();
  limpiarFormEmpresa();
  refrescar();
});
$('btnCancelarCE').addEventListener('click', limpiarFormEmpresa);

// =====================================================
//  PANEL ADMINISTRACIÓN (CRUD de usuarios, cursos y preguntas)
// =====================================================
document.querySelectorAll('[data-admintab]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-admintab]').forEach(b => b.classList.toggle('activa', b === btn));
    ['usuarios', 'cursos', 'preguntas'].forEach(t => {
      $('admin' + t.charAt(0).toUpperCase() + t.slice(1)).classList.toggle('oculto', btn.dataset.admintab !== t);
    });
  });
});

function renderAdmin() {
  $('statEstudiantes').textContent = usuarios.filter(u => u.rol === 'estudiante').length;
  $('statEmpresas').textContent = usuarios.filter(u => u.rol === 'empresa').length;
  $('statAdmins').textContent = usuarios.filter(u => u.rol === 'administrador').length;
  $('statCursos').textContent = cursos.length;
  $('statPreguntas').textContent = preguntas.length;

  $('tablaUsuarios').innerHTML = usuarios.map(u => `
    <tr>
      <td>${esc(u.nombre)}</td>
      <td>${esc(u.correo)}</td>
      <td>${esc(u.rol)}</td>
      <td>${esc(u.extra) || '-'}</td>
      <td><div class="acciones">
        <button class="btn btn-azul btn-sm" data-accion="adm-u-editar" data-id="${u.id}">Editar</button>
        <button class="btn btn-rojo btn-sm" data-accion="adm-u-borrar" data-id="${u.id}">Eliminar</button>
      </div></td>
    </tr>`).join('');

  $('tablaCursosAdmin').innerHTML = cursos.map(c => `
    <tr>
      <td>${esc(c.titulo)}</td>
      <td>${esc(c.materia)}</td>
      <td>${esc(c.nivel)}</td>
      <td>${esc(nombreEmpresa(c.empresaId))}</td>
      <td>${totalInscritos(c.id)}</td>
      <td><div class="acciones">
        <button class="btn btn-azul btn-sm" data-accion="adm-c-editar" data-id="${c.id}">Editar</button>
        <button class="btn btn-rojo btn-sm" data-accion="adm-c-borrar" data-id="${c.id}">Eliminar</button>
      </div></td>
    </tr>`).join('') || '<tr><td colspan="6" class="vacio">No hay cursos</td></tr>';

  $('tablaPreguntas').innerHTML = preguntas.map(q => `
    <tr>
      <td>${esc(MODULOS[q.modulo] || q.modulo)}</td>
      <td>${esc(q.p)}</td>
      <td>${esc(q.o[q.r])}</td>
      <td><div class="acciones">
        <button class="btn btn-azul btn-sm" data-accion="adm-p-editar" data-id="${q.id}">Editar</button>
        <button class="btn btn-rojo btn-sm" data-accion="adm-p-borrar" data-id="${q.id}">Eliminar</button>
      </div></td>
    </tr>`).join('') || '<tr><td colspan="4" class="vacio">No hay preguntas</td></tr>';

  const empresas = usuarios.filter(u => u.rol === 'empresa');
  const actual = $('acEmpresa').value;
  $('acEmpresa').innerHTML = empresas.map(u => `<option value="${u.id}">${esc(u.nombre)}</option>`).join('')
    || '<option value="">No hay empresas registradas</option>';
  if (actual) $('acEmpresa').value = actual;
}

// ---------- Usuarios ----------
function limpiarFormUsuario() {
  $('formAdminUsuario').reset();
  $('auId').value = '';
  $('tituloFormUsuario').textContent = 'Agregar usuario';
  $('auClave').placeholder = 'Contraseña (mínimo 6 caracteres)';
  $('btnCancelarAU').classList.add('oculto');
  aviso('msgAdminUsuario', '');
}

$('formAdminUsuario').addEventListener('submit', e => {
  e.preventDefault();
  const id = Number($('auId').value);
  const correo = $('auCorreo').value.trim().toLowerCase();
  const clave = $('auClave').value;
  const rol = $('auRol').value;

  if (usuarios.some(u => u.correo === correo && u.id !== id)) { aviso('msgAdminUsuario', 'Ese correo ya está registrado.'); return; }
  if (id === sesion.id && rol !== 'administrador') { aviso('msgAdminUsuario', 'No puedes quitarte tu propio rol de administrador.'); return; }
  if ((!id || clave) && clave.length < 6) { aviso('msgAdminUsuario', 'La contraseña debe tener mínimo 6 caracteres.'); return; }

  if (id) {
    const u = usuarios.find(x => x.id === id);
    u.nombre = $('auNombre').value.trim();
    u.correo = correo;
    u.rol = rol;
    u.extra = $('auExtra').value.trim();
    if (clave) u.clave = clave;
    if (id === sesion.id) actualizarBarra();
  } else {
    usuarios.push({ id: Date.now(), nombre: $('auNombre').value.trim(), correo, clave, rol, extra: $('auExtra').value.trim() });
  }
  persistir();
  limpiarFormUsuario();
  refrescar();
});
$('btnCancelarAU').addEventListener('click', limpiarFormUsuario);

// ---------- Cursos ----------
function limpiarFormCursoAdmin() {
  $('formAdminCurso').reset();
  $('acId').value = '';
  $('tituloFormCursoAdmin').textContent = 'Agregar curso';
  $('btnCancelarAC').classList.add('oculto');
  aviso('msgAdminCurso', '');
}

$('formAdminCurso').addEventListener('submit', e => {
  e.preventDefault();
  if (!$('acEmpresa').value) { aviso('msgAdminCurso', 'Primero debe existir una empresa registrada.'); return; }

  const datos = {
    titulo: $('acTitulo').value.trim(),
    empresaId: Number($('acEmpresa').value),
    materia: $('acMateria').value,
    nivel: $('acNivel').value,
    descripcion: $('acDescripcion').value.trim()
  };
  const id = Number($('acId').value);

  if (id) Object.assign(cursos.find(c => c.id === id), datos);
  else cursos.push({ id: Date.now(), ...datos });

  persistir();
  limpiarFormCursoAdmin();
  refrescar();
});
$('btnCancelarAC').addEventListener('click', limpiarFormCursoAdmin);

// ---------- Preguntas de los juegos ----------
function limpiarFormPregunta() {
  $('formAdminPregunta').reset();
  $('apId').value = '';
  $('tituloFormPregunta').textContent = 'Agregar pregunta';
  $('btnCancelarAP').classList.add('oculto');
  aviso('msgAdminPregunta', '');
}

$('formAdminPregunta').addEventListener('submit', e => {
  e.preventDefault();
  const o = [1, 2, 3, 4].map(n => $('apOp' + n).value.trim());

  if (new Set(o.map(x => x.toLowerCase())).size < 4) { aviso('msgAdminPregunta', 'Las 4 opciones deben ser diferentes.'); return; }

  const datos = { modulo: $('apModulo').value, p: $('apPregunta').value.trim(), o, r: Number($('apCorrecta').value) };
  const id = Number($('apId').value);

  if (id) Object.assign(preguntas.find(q => q.id === id), datos);
  else preguntas.push({ id: Date.now(), ...datos });

  persistir();
  limpiarFormPregunta();
  refrescar();
});
$('btnCancelarAP').addEventListener('click', limpiarFormPregunta);

// =====================================================
//  BOTONES DE TABLAS Y TARJETAS
// =====================================================
document.addEventListener('click', e => {
  const b = e.target.closest('[data-accion]');
  if (!b) return;
  const id = Number(b.dataset.id);

  switch (b.dataset.accion) {

    case 'inscribir':
      if (!sesion) { abrirAuth('login'); aviso('msgLogin', 'Inicia sesión como estudiante para inscribirte.'); break; }
      if (sesion.rol !== 'estudiante') { alert('Solo los estudiantes pueden inscribirse en los cursos.'); break; }
      inscripciones.push({ estudianteId: sesion.id, cursoId: id });
      persistir(); refrescar();
      break;

    case 'salir-curso':
      inscripciones = inscripciones.filter(i => !(i.estudianteId === sesion.id && i.cursoId === id));
      persistir(); refrescar();
      break;

    case 'emp-editar': {
      const c = cursos.find(x => x.id === id);
      $('ceId').value = c.id;
      $('ceTitulo').value = c.titulo;
      $('ceMateria').value = c.materia;
      $('ceNivel').value = c.nivel;
      $('ceDescripcion').value = c.descripcion;
      $('tituloFormEmpresa').textContent = 'Editar curso';
      $('btnGuardarCE').textContent = 'Actualizar curso';
      $('btnCancelarCE').classList.remove('oculto');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    }

    case 'emp-borrar':
      if (confirm('¿Eliminar este curso?')) {
        cursos = cursos.filter(c => c.id !== id);
        inscripciones = inscripciones.filter(i => i.cursoId !== id);
        persistir(); refrescar();
      }
      break;

    case 'adm-u-editar': {
      const u = usuarios.find(x => x.id === id);
      $('auId').value = u.id;
      $('auNombre').value = u.nombre;
      $('auCorreo').value = u.correo;
      $('auClave').value = '';
      $('auClave').placeholder = 'Déjala vacía para no cambiarla';
      $('auRol').value = u.rol;
      $('auExtra').value = u.extra;
      $('tituloFormUsuario').textContent = 'Editar usuario';
      $('btnCancelarAU').classList.remove('oculto');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    }

    case 'adm-u-borrar':
      if (id === sesion.id) { alert('No puedes eliminar tu propia cuenta.'); break; }
      if (confirm('¿Eliminar este usuario? También se borrarán sus cursos e inscripciones.')) {
        const idsCursos = cursos.filter(c => c.empresaId === id).map(c => c.id);
        cursos = cursos.filter(c => c.empresaId !== id);
        inscripciones = inscripciones.filter(i => i.estudianteId !== id && !idsCursos.includes(i.cursoId));
        usuarios = usuarios.filter(u => u.id !== id);
        persistir(); refrescar();
      }
      break;

    case 'adm-c-editar': {
      const c = cursos.find(x => x.id === id);
      $('acId').value = c.id;
      $('acTitulo').value = c.titulo;
      $('acEmpresa').value = c.empresaId;
      $('acMateria').value = c.materia;
      $('acNivel').value = c.nivel;
      $('acDescripcion').value = c.descripcion;
      $('tituloFormCursoAdmin').textContent = 'Editar curso';
      $('btnCancelarAC').classList.remove('oculto');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    }

    case 'adm-c-borrar':
      if (confirm('¿Eliminar este curso?')) {
        cursos = cursos.filter(c => c.id !== id);
        inscripciones = inscripciones.filter(i => i.cursoId !== id);
        persistir(); refrescar();
      }
      break;

    case 'adm-p-editar': {
      const q = preguntas.find(x => x.id === id);
      $('apId').value = q.id;
      $('apModulo').value = q.modulo;
      $('apPregunta').value = q.p;
      q.o.forEach((texto, i) => $('apOp' + (i + 1)).value = texto);
      $('apCorrecta').value = q.r;
      $('tituloFormPregunta').textContent = 'Editar pregunta';
      $('btnCancelarAP').classList.remove('oculto');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    }

    case 'adm-p-borrar':
      if (confirm('¿Eliminar esta pregunta?')) {
        preguntas = preguntas.filter(q => q.id !== id);
        persistir(); refrescar();
      }
      break;
  }
});

// =====================================================
//  MENÚ EN CELULAR, ANIMACIONES Y TECLA ESC
// =====================================================
$('menuBtn').addEventListener('click', () => $('menu').classList.toggle('abierto'));
document.querySelectorAll('#menu a').forEach(a => a.addEventListener('click', () => $('menu').classList.remove('abierto')));

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { cerrarJuego(); cerrarAuth(); }
});

const observador = new IntersectionObserver(entradas => {
  entradas.forEach(en => { if (en.isIntersecting) en.target.classList.add('visible'); });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => observador.observe(el));

// =====================================================
//  INICIO
// =====================================================
const usuarioGuardado = usuarios.find(u => u.id === Number(sessionStorage.getItem('lp_sesion')));
if (usuarioGuardado) {
  sesion = usuarioGuardado;
  actualizarBarra();
}
actualizarPuntos();
actualizarMejores();
renderPublico();
