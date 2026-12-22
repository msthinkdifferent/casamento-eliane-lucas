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
  // Tela de entrada: o toque libera o som em qualquer navegador.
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
      // botão pulsando, com um anel que se abre
      var p = ((agora || 0) % 1800) / 1800, k = 1 + 0.05 * Math.sin(p * Math.PI), a = 18 * p;
      c.save(); c.strokeStyle = 'rgba(128,96,44,' + (0.7 * (1 - p)) + ')'; c.lineWidth = 3;
      c.beginPath(); c.roundRect(m - 135 - a, y + 292 - a, 270 + 2 * a, 64 + 2 * a, 32 + a); c.stroke();
      c.translate(m, y + 324); c.scale(k, k);
      c.fillStyle = '#4a5030'; c.beginPath(); c.roundRect(-135, -32, 270, 64, 32); c.fill();
      c.fillStyle = '#fff'; c.font = '700 21px Lora, Georgia, serif'; c.fillText('Celebrar conosco', 0, 7);
      c.restore();
    }
    (function animar(agora) { if (capa.parentNode) { pintar(agora); requestAnimationFrame(animar); } })();
    if (document.fonts) { document.fonts.load('40px Script'); document.fonts.load('700 20px Lora'); }
    capa.onclick = function () {
      querTocar = true; som.play().catch(function () {});
      raiz.style.overflow = ''; raiz.removeChild(capa);
    };
  }
  telaDeEntrada();
  if (botao.animate) botao.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 1800, iterations: Infinity });

  desenhar(false);
  if (document.fonts) document.fonts.ready.then(function () { desenhar(!som.paused); });
})();
