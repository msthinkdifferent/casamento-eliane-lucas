// Dedinho "toque aqui" sobre o que é clicável. Desenhado em <canvas>, fica igual em qualquer celular.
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
  function dedos(c, alvos, ox, oy, agora) {
    var sobe = Math.abs(Math.sin(agora / 450)) * 7;
    c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = '#000';
    Array.prototype.forEach.call(alvos, function (el) {
      var r = el.getBoundingClientRect();
      if (!r.width || r.bottom < -40 || r.top > innerHeight + 40) return;
      var carta = el.classList.contains('carta');
      c.font = (carta ? 28 : 36) + 'px sans-serif';
      var x = r.right + ox - (carta ? 28 : 34), y = (carta ? r.top + r.height / 2 - 10 : r.bottom - 22) + oy;
      c.fillText('👆', x, y + sobe);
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
