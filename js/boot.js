// Guardián de arranque (script clásico, corre aunque app.js falle).
// Si la app da un error o no termina de arrancar, lo muestra en pantalla en vez de dejarla negra,
// con un botón para repararla (borra solo la copia de la app, NO la música ni la biblioteca).
(function () {
  var shown = false;
  function show(title, detail) {
    if (shown || window.__gipotifyReady) return;
    shown = true;
    var box = document.createElement('div');
    box.className = 'boot-fail';
    var h = document.createElement('h2'); h.textContent = title;
    var p = document.createElement('p');
    p.textContent = 'Tus canciones siguen guardadas. Si “Reintentar” no lo arregla, toca “Reparar la app” (con internet) y, si sigue igual, mándale a Claude una foto de este mensaje.';
    var pre = document.createElement('pre'); pre.textContent = detail || '';
    var retry = document.createElement('button'); retry.className = 'btn'; retry.textContent = 'Reintentar';
    retry.onclick = function () { location.reload(); };
    var fix = document.createElement('button'); fix.className = 'btn primary'; fix.textContent = 'Reparar la app';
    fix.onclick = function () {
      fix.disabled = true; fix.textContent = 'Reparando…';
      var jobs = [];
      if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
      if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
      Promise.all(jobs).catch(function () {}).then(function () { location.reload(); });
    };
    box.append(h, p, pre, retry, fix);
    (document.body || document.documentElement).appendChild(box);
  }
  window.__gipotifyFail = show;
  window.addEventListener('error', function (e) {
    show('Gipotify tuvo un error al abrir', (e.message || 'Error') + (e.filename ? '\n' + e.filename.split('/').pop() + ':' + e.lineno : ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason; show('Gipotify tuvo un error al abrir', r && (r.stack || r.message) || String(r));
  });
  setTimeout(function () {
    show('Gipotify no terminó de arrancar', 'Etapa: ' + (window.__gipotifyStage || 'cargando el código de la app'));
  }, 12000);
})();
