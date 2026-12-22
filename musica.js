// Botão da música. É desenhado em <canvas> para continuar claro no Samsung Internet.
(function () {
  var som = new Audio('musica.mp3?v=2'); som.loop = true; som.preload = 'none'; som.volume = 0.6;
  var botao = document.createElement('button'), tela = document.createElement('canvas');
  botao.type = 'button'; botao.id = 'musica';
  botao.style.cssText = 'position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:6;border:0;padding:0;background:none;cursor:pointer;line-height:0;-webkit-tap-highlight-color:transparent';
  botao.appendChild(tela); document.documentElement.appendChild(botao);
  function desenhar(tocando) {
    var e = Math.min(window.devicePixelRatio || 1, 2.5), texto = tocando ? '❚❚  Pausar' : '♫  Música';
    var w = 150, h = 58;
    tela.width = w * e; tela.height = h * e; tela.style.width = w + 'px'; tela.style.height = h + 'px';
    var c = tela.getContext('2d'); c.scale(e, e);
    c.fillStyle = '#4a5030'; c.strokeStyle = '#fff'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 27); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.font = '700 19px Lora, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(texto, w / 2, h / 2 + 1);
    botao.setAttribute('aria-label', tocando ? 'Pausar música' : 'Tocar música');
  }
  var querTocar = false;
  // o aparelho lembra que a pessoa já entrou e se ela pausou a música
  function lembrado(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lembrar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  // sem a tela de entrada, a música começa no primeiro toque em qualquer lugar do site
  var gestos = ['click', 'touchend', 'keydown'];
  function primeiroToque(ev) { if (!botao.contains(ev.target)) tocar(); }
  function esperarToque(liga) {
    gestos.forEach(function (g) { document[liga ? 'addEventListener' : 'removeEventListener'](g, primeiroToque, true); });
  }
  function tocar() {
    querTocar = true;
    var p = som.play();
    if (p) p.then(function () { esperarToque(false); }).catch(function () {});
  }
  botao.onclick = function () {
    esperarToque(false);
    if (som.paused) { lembrar('musica', 'ligada'); tocar(); }
    else { lembrar('musica', 'pausada'); querTocar = false; som.pause(); }
  };
  som.onplay = function () { desenhar(true); };
  som.onpause = function () { desenhar(false); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) som.pause(); else if (querTocar) som.play().catch(function () {});
  });
  // Tela de entrada: o toque libera o som em qualquer navegador.
  // cursor do mouse que "clica": seta branca com contorno escuro e risquinhos no clique
  function cursorMouse(c, x, y, e, agora) {
    var p = (agora % 1300) / 1300, aperta = p < 0.25 ? Math.sin(p / 0.25 * Math.PI) : 0;
    var longe = p < 0.25 ? 0 : Math.sin((p - 0.25) / 0.75 * Math.PI) * 5;
    c.save(); c.translate(x + longe, y + longe); c.scale(e * (1 - 0.12 * aperta), e * (1 - 0.12 * aperta));
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath();
    [[0, 0], [0, 17], [4.2, 13.2], [7.2, 20], [10.4, 18.6], [7.4, 12], [12.6, 11.6]].forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); });
    c.closePath(); c.fillStyle = '#fff'; c.strokeStyle = '#23211a'; c.lineWidth = 1.6; c.fill(); c.stroke();
    if (p < 0.4) { // risquinhos do clique
      c.strokeStyle = '#b8862f'; c.lineWidth = 1.8; c.beginPath();
      c.moveTo(-3, -2); c.lineTo(-7, -4); c.moveTo(1, -4); c.lineTo(0, -8.5); c.moveTo(-4, 3); c.lineTo(-8.5, 4);
      c.stroke();
    }
    c.restore();
  }
  function telaDeEntrada() {
    var capa = document.createElement('button'), t = document.createElement('canvas'), raiz = document.documentElement;
    capa.type = 'button'; capa.id = 'abrir'; capa.setAttribute('aria-label', 'Celebrar conosco');
    capa.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:8;border:0;padding:0;background:none;cursor:pointer;line-height:0;-webkit-tap-highlight-color:transparent';
    t.style.cssText = 'width:100%;height:100%'; capa.appendChild(t); raiz.appendChild(capa); raiz.style.overflow = 'hidden';
    function pintar(agora) {
      if (!capa.parentNode) return;
      var e = Math.min(window.devicePixelRatio || 1, 2.5), w = capa.clientWidth, h = capa.clientHeight, m = w / 2;
      t.width = w * e; t.height = h * e;
      var c = t.getContext('2d'); c.scale(e, e); c.textAlign = 'center';
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#80602c'; c.lineWidth = 1; c.strokeRect(16, 16, w - 32, h - 32);
      var y = h / 2 - 150, nome = Math.min(84, w * 0.2);
      c.fillStyle = '#4a5030'; c.font = '700 17px Lora, Georgia, serif'; c.fillText('O CASAMENTO DE', m, y);
      c.fillStyle = '#80602c'; c.font = nome + 'px Script, cursive'; c.fillText('Eliane', m, y + 92);
      c.font = nome * 0.55 + 'px Script, cursive'; c.fillText('&', m, y + 140);
      c.font = nome + 'px Script, cursive'; c.fillText('Lucas', m, y + 214);
      c.fillStyle = '#23211a'; c.font = '600 18px Lora, Georgia, serif'; c.fillText('26 . 12 . 2026', m, y + 262);
      c.fillStyle = '#4a5030'; c.beginPath(); c.roundRect(m - 135, y + 292, 270, 64, 32); c.fill();
      c.fillStyle = '#fff'; c.font = '700 21px Lora, Georgia, serif'; c.fillText('Celebrar conosco', m, y + 331);
      cursorMouse(c, m + 98, y + 336, 2, agora || 0);
    }
    (function animar(agora) { if (capa.parentNode) { pintar(agora); requestAnimationFrame(animar); } })();
    if (document.fonts) { document.fonts.load('40px Script'); document.fonts.load('700 20px Lora'); }
    capa.onclick = function () {
      lembrar('entrou', '1'); lembrar('musica', 'ligada'); tocar();
      raiz.style.overflow = ''; raiz.removeChild(capa);
    };
  }
  // a tela de entrada aparece só na primeira visita
  if (!lembrado('entrou')) telaDeEntrada();
  else if (lembrado('musica') !== 'pausada') { esperarToque(true); tocar(); }

  desenhar(false);
  if (document.fonts) document.fonts.ready.then(function () { desenhar(!som.paused); });
})();
