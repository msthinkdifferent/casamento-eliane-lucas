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
  botao.onclick = function () { if (som.paused) { querTocar = true; som.play().catch(function () {}); } else { querTocar = false; som.pause(); } };
  som.onplay = function () { desenhar(true); };
  som.onpause = function () { desenhar(false); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) som.pause(); else if (querTocar) som.play().catch(function () {});
  });
  desenhar(false);
  if (document.fonts) document.fonts.ready.then(function () { desenhar(!som.paused); });
})();
