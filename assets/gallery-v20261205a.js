/* Галерея «Наши вывозы»: читает /assets/gallery/gallery.json; пока список пуст, секция скрыта. */
(function () {
  var sec = document.getElementById('gallery'), grid = document.getElementById('gallery-grid');
  if (!sec || !grid || grid.children.length) return;
  fetch('/assets/gallery/gallery.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : []; }).then(function (list) {
    if (!Array.isArray(list) || !list.length) return;
    list.forEach(function (it) {
      if (!it || !it.src) return;
      var a = document.createElement('a'); a.href = it.src; a.target = '_blank'; a.rel = 'noopener';
      var i = document.createElement('img'); i.src = it.src; i.alt = it.alt || 'Вывоз и утилизация оргтехники'; i.loading = 'lazy'; i.decoding = 'async'; i.width = 1200; i.height = 900;
      a.appendChild(i); grid.appendChild(a);
    });
    if (grid.children.length) sec.hidden = false;
  }).catch(function () {});
})();
