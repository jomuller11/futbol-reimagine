// ============================================================
// apariencia.js — colores, logo e imágenes de la temporada.
// Los elige el organizador en el admin (Torneo → Apariencia) y llegan
// por data/admin/apariencia.json. Va en el <head>: aplica enseguida lo
// último guardado en el teléfono (así no parpadea) y después lo actualiza.
// Sin respuesta o sin cambios, quedan los de siempre (styles.css).
// ============================================================
(function () {
  var CLAVE = 'apariencia';
  var COLORES = {
    primary: '--primary', primaryDark: '--primary-dark', primaryLight: '--primary-light',
    accent: '--accent', accentDark: '--accent-dark', accentLight: '--accent-light',
  };
  var IMAGENES = { logo: '--logo', portada: '--img-portada', copa: '--img-copa' };
  // Solo imágenes del depósito del admin: nada de otra dirección.
  var URL_OK = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/apariencia\/[a-z0-9-]+\/[A-Za-z0-9_-]+\.(png|jpg)$/;
  var html = document.documentElement;

  function aplicar(t) {
    var colores = (t && t.colores) || {};
    var imagenes = (t && t.imagenes) || {};
    Object.keys(COLORES).forEach(function (k) {
      var v = colores[k];
      if (/^#[0-9A-F]{6}$/.test(v)) html.style.setProperty(COLORES[k], v);
      else html.style.removeProperty(COLORES[k]);
    });
    Object.keys(IMAGENES).forEach(function (k) {
      var ok = URL_OK.test(imagenes[k]);
      if (ok) html.style.setProperty(IMAGENES[k], 'url("' + imagenes[k] + '")');
      else html.style.removeProperty(IMAGENES[k]);
      if (k !== 'logo') html.classList.toggle('con-img-' + k, ok);
    });
    var barra = document.querySelector('meta[name="theme-color"]');
    if (barra && /^#[0-9A-F]{6}$/.test(colores.primaryDark)) barra.content = colores.primaryDark;
  }

  var guardada = null;
  try { guardada = localStorage.getItem(CLAVE); } catch (_) {}
  if (guardada) { try { aplicar(JSON.parse(guardada)); } catch (_) {} }

  fetch('data/admin/apariencia.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (t) {
      if (!t || !t.colores) return;
      var nueva = JSON.stringify(t);
      if (nueva === guardada) return;
      aplicar(t);
      try { localStorage.setItem(CLAVE, nueva); } catch (_) {}
    })
    .catch(function () {});
})();
