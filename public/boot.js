// Runs in <head>, before first paint.
(function () {
  var html = document.documentElement;

  // Window colour, chosen in the menu's Config button (like FF7's Config screen).
  // Classic blue is materia-ui's default, so it needs no attribute.
  var colour = null;
  try { colour = localStorage.getItem('window-colour'); } catch (e) { /* storage blocked */ }
  if (colour && colour !== 'classic') html.setAttribute('data-mako-theme', colour);

  // CRT filter, also from the menu's Config options. Off unless the visitor turned it on.
  try { if (localStorage.getItem('crt') === 'on') html.setAttribute('data-crt', ''); } catch (e) { /* storage blocked */ }

  // Minimum width: the layout never gets narrower than MIN_WIDTH. In a window
  // narrower than that, the whole page is scaled down to fit instead, so the
  // header and content keep their 320px layout rather than squashing or
  // scrolling sideways. Browsers without CSS zoom fall back to sideways scroll.
  var MIN_WIDTH = 320;
  function fit() {
    html.style.zoom = '';
    var width = html.clientWidth;
    if (width > 0 && width < MIN_WIDTH) html.style.zoom = String(width / MIN_WIDTH);
  }
  fit();
  document.addEventListener('DOMContentLoaded', fit);
  window.addEventListener('resize', fit);
})();
