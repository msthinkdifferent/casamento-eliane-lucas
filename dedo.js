// Cursor de mouse "clique aqui" sobre o que é clicável. Desenhado em <canvas>, fica igual em qualquer celular.
(function () {
  var janela = document.querySelector('dialog'), escala = Math.min(window.devicePixelRatio || 1, 2.5);
  function criar(pai, estilo) {
    var t = document.createElement('canvas'); t.setAttribute('aria-hidden', 'true');
    t.style.cssText = 'left:0;top:0;pointer-events:none;' + estilo; pai.appendChild(t); return t;
  }
  var pagina = criar(document.documentElement, 'position:fixed;z-index:5');
  var naJanela = criar(janela, 'position:absolute;z-index:6');

  function preparar(tela, w, h) {
    var pw = Math.ceil(w * escala), ph = Math.ceil(h * escala);
    if (tela.width !== pw || tela.height !== ph) {
      tela.width = pw; tela.height = ph; tela.style.width = w + 'px'; tela.style.height = h + 'px';
    }
    var c = tela.getContext('2d'); c.setTransform(escala, 0, 0, escala, 0, 0); c.clearRect(0, 0, w, h); return c;
  }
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
  function dedos(c, alvos, ox, oy, agora) {
    Array.prototype.forEach.call(alvos, function (el) {
      var r = el.getBoundingClientRect();
      if (!r.width || r.bottom < -30 || r.top > innerHeight + 30) return;
      var carta = el.classList.contains('carta');
      cursorMouse(c, r.right + ox - (carta ? 32 : 34), r.top + r.height / 2 + oy - (carta ? 8 : 2), carta ? 1.35 : 1.6, agora);
    });
  }
  (function animar(agora) {
    agora = agora || 0;
    var c = preparar(pagina, document.documentElement.clientWidth, innerHeight);
    if (!janela.open) dedos(c, document.querySelectorAll('header .botao, .carta'), 0, 0, agora);
    else {
      var r = janela.getBoundingClientRect();
      naJanela.style.display = 'none';
      var w = janela.clientWidth, h = janela.scrollHeight;
      naJanela.style.display = 'block';
      dedos(preparar(naJanela, w, h), janela.querySelectorAll('.botao, label.foto'), -r.left, janela.scrollTop - r.top, agora);
    }
    requestAnimationFrame(animar);
  })();
})();
