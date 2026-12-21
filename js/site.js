// ============================================================
// site.js — utilidades compartidas (tab bar, mi equipo, forma)
// Requiere data/torneo.js cargado antes.
// ============================================================

// ---------- Mi equipo (favorito, persistido en el teléfono) ----------
function getMiEquipo() {
  const id = localStorage.getItem('miEquipo');
  return id && EQUIPOS[id] ? id : null;
}

function setMiEquipo(id) {
  if (id) localStorage.setItem('miEquipo', id);
  else localStorage.removeItem('miEquipo');
}

// ---------- Últimos N resultados de un equipo (G/E/P) ----------
function computeForma(id, n) {
  n = n || 5;
  const res = [];
  FIXTURE.filter(f => f.estado === 'jugada').forEach(f => {
    fechaPartidos(f).forEach(p => {
      if ((p.local === id || p.visitante === id) && p.golesL !== undefined) {
        const gp = p.local === id ? p.golesL : p.golesV;
        const gr = p.local === id ? p.golesV : p.golesL;
        res.push(gp > gr ? 'G' : (gp < gr ? 'P' : 'E'));
      }
    });
  });
  return res.slice(-n);
}

function formaDotsHtml(id) {
  const forma = computeForma(id);
  if (!forma.length) return '';
  return forma.map(r =>
    `<span class="forma-dot ${r === 'G' ? 'g' : (r === 'E' ? 'e' : 'p')}">${r}</span>`
  ).join('');
}

// ---------- Zona de la fase final según la posición (0-based) ----------
// 1°-4° → A · 5°-8° → B · 9°-12° → C
function zonaDestino(idx) {
  if (idx < 4) return 'A';
  if (idx < 8) return 'B';
  return 'C';
}

function zonaLegendHtml() {
  return `
    <div class="zona-legend">
      <span class="item"><span class="swatch a"></span> 1°-4° → Zona A</span>
      <span class="item"><span class="swatch b"></span> 5°-8° → Zona B</span>
      <span class="item"><span class="swatch c"></span> 9°-12° → Zona C</span>
    </div>
  `;
}

// ---------- Zona real de fase final de un equipo (A/B/C), según datos oficiales ----------
function getZonaFinal(id) {
  for (const z of ['A', 'B', 'C']) {
    const arr = (typeof POSICIONES !== 'undefined') && POSICIONES['zona' + z];
    if (arr && arr.some(r => r.id === id)) return z;
  }
  return null;
}

// ---------- Próximo partido de un equipo ----------
function getProximoPartido(id) {
  for (const f of FIXTURE) {
    if (f.estado !== 'pendiente') continue;
    for (const [zona, partidos] of Object.entries(f.zonas)) {
      for (const p of partidos) {
        if (p.local === id || p.visitante === id) {
          return { ...p, fecha: f.fecha, fechaTexto: f.fechaTexto, zona,
                   rival: p.local === id ? p.visitante : p.local };
        }
      }
    }
  }
  return null;
}

// ---------- Tab bar inferior (mobile) ----------
const TABBAR_ICONS = {
  inicio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"></path></svg>',
  fixture: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="14" rx="2"></rect><line x1="4" y1="10" x2="20" y2="10"></line><line x1="9" y1="4" x2="9" y2="7"></line><line x1="15" y1="4" x2="15" y2="7"></line></svg>',
  posiciones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="18" x2="20" y2="18"></line></svg>',
  equipos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 L19 6 V11 C19 15.5 16 19 12 21 C8 19 5 15.5 5 11 V6 Z"></path></svg>',
  stats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="20" x2="6" y2="12"></line><line x1="12" y1="20" x2="12" y2="6"></line><line x1="18" y1="20" x2="18" y2="15"></line></svg>',
  // Trofeo de copa (bowl + handles + base) — para la pestaña Copa Final
  copa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4 H17 V9 C17 12 14.5 14 12 14 C9.5 14 7 12 7 9 Z"></path><path d="M7 6 H4 V8 C4 10 5.5 11 7 11"></path><path d="M17 6 H20 V8 C20 10 18.5 11 17 11"></path><line x1="12" y1="14" x2="12" y2="18"></line><line x1="8" y1="20" x2="16" y2="20"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>',
};

function renderTabBar(active) {
  const tabs = [
    { id: 'inicio',     label: 'Inicio',   href: 'index.html' },
    { id: 'fixture',    label: 'Fixture',  href: 'fixture.html' },
    { id: 'posiciones', label: 'Tablas',   href: 'estadisticas.html' },
    { id: 'equipos',    label: 'Equipos',  href: 'equipos.html' },
    { id: 'copa',       label: 'Copa',     href: 'bracket.html' },
  ];
  const nav = document.createElement('nav');
  nav.className = 'tabbar';
  nav.innerHTML = tabs.map(t => `
    <a href="${t.href}" class="tabbar-item ${t.id === active ? 'on' : ''}"${t.id === active ? ' aria-current="page"' : ''}>
      <span class="ico">${TABBAR_ICONS[t.id]}</span>
      ${t.label}
    </a>
  `).join('');
  document.body.appendChild(nav);
  document.body.classList.add('has-tabbar');
}

// ============================================================
// Temporadas: las guardadas en el sitio (data/torneo-meta.json, 2026) más
// las que publica el admin (data/admin/meta.json). Si una está en los dos
// lados, gana la guardada en el sitio.
// ============================================================
async function temporadas() {
  const leer = (u) => fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const [fijo, admin] = await Promise.all([leer('data/torneo-meta.json'), leer('data/admin/meta.json')]);
  const cerradas = ((fijo && fijo.cerrados) || []).map(t => Object.assign({ fuente: 'archivo' }, t));
  const vistos = new Set(cerradas.map(t => t.slug));
  for (const t of (admin && admin.torneos) || []) {
    if (t.estado !== 'finalizado' || vistos.has(t.slug)) continue;
    cerradas.push(Object.assign({ año: t.anio }, t));
  }
  cerradas.sort((a, b) => (b.año || 0) - (a.año || 0));
  const activo = (admin && admin.activo) || (fijo && fijo.activo) || null;
  return { activo, cerradas, admin };
}

// Código público de un jugador por equipo y nombre (solo en torneos del admin).
function idJugador(equipo, nombre) {
  if (typeof JUGADORES !== 'object' || !JUGADORES) return null;
  const j = (JUGADORES[equipo] || []).find(x => x.nombre.toUpperCase() === String(nombre).toUpperCase());
  return j ? j.id : null;
}

// Link al perfil de un jugador: con código público por código (así junta
// todos sus torneos); si no, por equipo y nombre en el torneo cargado.
function linkJugador(equipo, nombre, id) {
  return id
    ? `jugador.html?id=${encodeURIComponent(id)}`
    : `jugador.html?equipo=${encodeURIComponent(equipo)}&nombre=${encodeURIComponent(nombre)}`;
}

// ============================================================
// Menú del teléfono: hoja desde abajo con todas las secciones.
// Se arma con los links del <nav> de cada página, fuera del header y
// con position: fixed, para que nada lo tape (en la app instalada el
// desplegable viejo quedaba debajo del contenido).
// ============================================================
const MENU_ICONS = {
  'index.html': TABBAR_ICONS.inicio,
  'fixture.html': TABBAR_ICONS.fixture,
  'equipos.html': TABBAR_ICONS.equipos,
  'estadisticas.html': TABBAR_ICONS.stats,
  'bracket.html': TABBAR_ICONS.copa,
  'palmares.html': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5"></circle><path d="M9 13.5 L7.5 21 L12 18.5 L16.5 21 L15 13.5"></path></svg>',
};

function armarMenuMovil() {
  const boton = document.querySelector('.mobile-toggle');
  const nav = document.getElementById('nav');
  if (!boton || !nav || document.getElementById('menu-hoja')) return;

  const pagina = (location.pathname.split('/').pop() || 'index.html');
  const secciones = [...nav.querySelectorAll('a:not(.nav-inscripcion)')].map(a => {
    const href = a.getAttribute('href');
    const on = href === pagina;
    return `<a href="${href}" class="${on ? 'on' : ''}"${on ? ' aria-current="page"' : ''}>` +
      `<span class="ico">${MENU_ICONS[href] || ''}</span>${a.textContent.trim()}</a>`;
  }).join('');
  const stats = [
    ['goleadores', 'Goleadores'],
    ['fairplay', 'Fair Play'],
    ['valla', 'Valla menos vencida'],
    ['sanciones', 'Sanciones'],
  ].map(([tab, txt]) => `<a href="estadisticas.html?tab=${tab}">${txt}</a>`).join('');

  const capa = document.createElement('div');
  capa.className = 'menu-capa';
  const hoja = document.createElement('div');
  hoja.className = 'menu-hoja';
  hoja.id = 'menu-hoja';
  hoja.setAttribute('role', 'dialog');
  hoja.setAttribute('aria-modal', 'true');
  hoja.setAttribute('aria-label', 'Menú');
  hoja.innerHTML =
    '<div class="menu-agarre" aria-hidden="true"></div>' +
    '<div class="menu-cabeza"><span class="menu-titulo">Secciones</span>' +
    '<button type="button" class="menu-cerrar" aria-label="Cerrar menú">×</button></div>' +
    `<nav class="menu-grilla" aria-label="Secciones">${secciones}</nav>` +
    '<div class="menu-titulo" style="margin-bottom:8px">Estadísticas</div>' +
    `<nav class="menu-lista" aria-label="Estadísticas">${stats}</nav>`;
  document.body.append(capa, hoja);
  if (inscripcionAbierta) linkInscripcionEnHoja(inscripcionAbierta);

  const abrir = () => {
    document.body.classList.add('menu-abierto');
    boton.setAttribute('aria-expanded', 'true');
    hoja.querySelector('.menu-cerrar').focus({ preventScroll: true });
  };
  const cerrar = () => {
    if (!document.body.classList.contains('menu-abierto')) return;
    document.body.classList.remove('menu-abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.focus({ preventScroll: true });
  };
  boton.addEventListener('click', () =>
    document.body.classList.contains('menu-abierto') ? cerrar() : abrir());
  capa.addEventListener('click', cerrar);
  hoja.querySelector('.menu-cerrar').addEventListener('click', cerrar);
  hoja.addEventListener('click', e => { if (e.target.closest('a')) cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  // Al volver con el botón "atrás" la página puede venir de la caché con el menú abierto.
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('menu-abierto');
    boton.setAttribute('aria-expanded', 'false');
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', armarMenuMovil);
} else {
  armarMenuMovil();
}

// ============================================================
// Inscripción abierta: el admin dice si se están recibiendo inscripciones
// (data/admin/inscripcion.json). Solo mientras estén abiertas se muestra
// el link al formulario: destacado en el menú de todas las páginas y con
// un aviso en la home. Si el admin no responde, no se muestra nada.
// ============================================================
var inscripcionAbierta = null;

const ICONO_INSCRIPCION = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3 H7 a2 2 0 0 0 -2 2 V19 a2 2 0 0 0 2 2 H17 a2 2 0 0 0 2 -2 V8 Z"></path><path d="M14 3 V8 H19"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></svg>';

function escHtml(t) {
  return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// "hasta el 1 de marzo" (con la hora si no cierra a fin del día), hora de Buenos Aires.
function textoCierreInscripcion(hasta) {
  const d = new Date(hasta);
  if (isNaN(d)) return '';
  const zona = { timeZone: 'America/Argentina/Buenos_Aires' };
  const dia = d.toLocaleDateString('es-AR', Object.assign({ day: 'numeric', month: 'long' }, zona));
  const hora = d.toLocaleTimeString('es-AR', Object.assign({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, zona));
  return 'hasta el ' + dia + (hora === '23:59' || hora === '00:00' ? '' : ' a las ' + hora);
}

function linkInscripcionEnHoja(insc) {
  const grilla = document.querySelector('#menu-hoja .menu-grilla');
  if (!grilla || grilla.querySelector('.menu-inscripcion')) return;
  const a = document.createElement('a');
  a.href = insc.url;
  a.className = 'menu-inscripcion';
  a.innerHTML = `<span class="ico">${ICONO_INSCRIPCION}</span>Inscribite al ${escHtml(insc.torneo.nombre)}`;
  grilla.insertBefore(a, grilla.firstChild);
}

function mostrarInscripcion(insc) {
  inscripcionAbierta = insc;
  const titulo = escHtml(insc.torneo.nombre);
  const cierre = insc.hasta ? textoCierreInscripcion(insc.hasta) : '';

  // Menú de escritorio: link destacado al final.
  const nav = document.getElementById('nav');
  if (nav && !nav.querySelector('.nav-inscripcion')) {
    const a = document.createElement('a');
    a.href = insc.url;
    a.className = 'nav-inscripcion';
    a.textContent = 'Inscribite';
    nav.appendChild(a);
  }
  // Menú del teléfono (si ya se armó; si no, lo agrega armarMenuMovil).
  linkInscripcionEnHoja(insc);

  // Aviso en la home.
  const slot = document.getElementById('inscripcion-slot');
  if (slot && !slot.firstChild) {
    slot.innerHTML =
      '<section class="inscripcion" aria-label="Inscripción abierta">' +
        `<span class="inscripcion-ico" aria-hidden="true">${ICONO_INSCRIPCION}</span>` +
        '<div class="inscripcion-main">' +
          '<div class="inscripcion-eyebrow">Inscripción abierta</div>' +
          `<div class="inscripcion-titulo">${titulo}</div>` +
          `<p class="inscripcion-texto">Anotate${cierre ? ' ' + escHtml(cierre) : ''}. Cada jugador se inscribe para la temporada, aunque haya jugado antes.</p>` +
        '</div>' +
        `<a class="inscripcion-cta" href="${escHtml(insc.url)}">Inscribirme</a>` +
      '</section>';
    slot.hidden = false;
  }
}

(function cargarInscripcion() {
  fetch('data/admin/inscripcion.json', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      if (!d || d.abierta !== true || !d.torneo || typeof d.url !== 'string') return;
      if (!/^https:\/\/|^http:\/\/localhost[:/]/.test(d.url)) return;
      // Por si quedó guardado sin conexión después del cierre.
      if (d.hasta && Date.parse(d.hasta) < Date.now()) return;
      const mostrar = () => mostrarInscripcion(d);
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mostrar);
      else mostrar();
    })
    .catch(() => {});
})();

// ============================================================
// App en el teléfono: service worker + aviso "Instalá la app"
// ============================================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      // La app instalada casi nunca se recarga del todo (sobre todo en
      // iPhone): al volver a ella, buscar si hay una versión nueva.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    }).catch(() => {});
  });
  // Si se instaló una versión nueva mientras la app estaba abierta, mostrarla.
  // Solo si ya había una (la primera instalación no recarga) y una sola vez.
  if (navigator.serviceWorker.controller) {
    let recargada = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (recargada) return;
      recargada = true;
      location.reload();
    });
  }
}

let pedidoInstalar = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  pedidoInstalar = e;
  mostrarInstalar();
});
window.addEventListener('appinstalled', () => {
  pedidoInstalar = null;
  const b = document.getElementById('instalar-app');
  if (b) b.remove();
});

function esApp() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function esIOS() {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

function instalarDescartado() {
  try {
    const t = Number(localStorage.getItem('instalarDescartado') || 0);
    return Date.now() - t < 30 * 24 * 3600 * 1000; // vuelve a ofrecerlo al mes
  } catch (_) { return false; }
}

const ICONO_COMPARTIR = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';

function mostrarInstalar() {
  if (esApp() || instalarDescartado()) return;
  // Solo en la home y en teléfonos/tablets.
  const enHome = /(^|\/)(index\.html)?$/.test(location.pathname);
  if (!enHome || !window.matchMedia('(pointer: coarse)').matches) return;
  const cont = document.querySelector('main.page .container');
  if (!cont) return;

  let cuerpo;
  if (pedidoInstalar) {
    cuerpo = '<p class="instalar-texto">Tené el fixture, las posiciones y los resultados a un toque, como cualquier app.</p>' +
      '<button type="button" class="btn btn-primary instalar-btn" id="instalar-si">Instalar</button>';
  } else if (esIOS()) {
    cuerpo = '<p class="instalar-texto">Tocá ' + ICONO_COMPARTIR + ' <strong>Compartir</strong> abajo en Safari y después <strong>Agregar a inicio</strong>.</p>';
  } else {
    cuerpo = '<p class="instalar-texto">Abrí el menú del navegador (<strong>⋮</strong>) y elegí <strong>Agregar a la pantalla de inicio</strong> o <strong>Instalar app</strong>.</p>';
  }

  let b = document.getElementById('instalar-app');
  if (!b) {
    b = document.createElement('section');
    b.id = 'instalar-app';
    b.className = 'instalar';
    b.setAttribute('aria-label', 'Instalar la app');
    cont.insertBefore(b, cont.firstChild);
  }
  b.innerHTML =
    '<img src="icons/icon-192.png" alt="" class="instalar-icono" width="44" height="44">' +
    '<div class="instalar-main"><div class="instalar-titulo">Llevá el torneo en tu teléfono</div>' + cuerpo + '</div>' +
    '<button type="button" class="instalar-cerrar" id="instalar-no" aria-label="Ahora no">×</button>';

  const si = document.getElementById('instalar-si');
  if (si) si.addEventListener('click', async () => {
    if (!pedidoInstalar) return;
    pedidoInstalar.prompt();
    await pedidoInstalar.userChoice.catch(() => null);
    pedidoInstalar = null;
    b.remove();
  });
  document.getElementById('instalar-no').addEventListener('click', () => {
    try { localStorage.setItem('instalarDescartado', String(Date.now())); } catch (_) {}
    b.remove();
  });
}

// iPhone y otros navegadores no avisan: se muestra con las instrucciones.
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => { if (!pedidoInstalar) mostrarInstalar(); }, esIOS() ? 0 : 2500);
});

// ============================================================
// "← Volver": en la app instalada en iPhone no hay botón atrás. Si se llegó
// desde otra página del sitio, vuelve a esa; si no (link compartido, app
// recién abierta), sigue el href de respaldo del link.
// ============================================================
function volver(ev) {
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.origin === location.origin && ref.href !== location.href && history.length > 1) {
      ev.preventDefault();
      history.back();
    }
  } catch (_) { /* sigue el link */ }
}

// ============================================================
// Datos frescos al volver a la app: en la app instalada no se puede
// deslizar para recargar. Si quedó en segundo plano más de 10 minutos,
// al volver se recarga (el service worker trae primero lo de la red).
// ============================================================
(function recargarAlVolver() {
  const ESPERA = 10 * 60 * 1000;
  let oculta = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { oculta = Date.now(); return; }
    if (oculta && Date.now() - oculta > ESPERA && navigator.onLine !== false) location.reload();
  });
})();
