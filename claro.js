// Samsung Internet escurece a página mesmo pedindo modo claro, mas não altera o que é
// desenhado em <canvas>. Aqui o site é "pintado" por cima, e os toques passam direto.
(function () {
  if (!/SamsungBrowser/i.test(navigator.userAgent) && !/[?&]claro=1/.test(location.search)) return;
  var ALTURA = 700, raiz = document.documentElement, corpo = document.body;
  var escala = Math.min(window.devicePixelRatio || 1, 2.5);
  if (!document.createElement('canvas').getContext('2d').roundRect) return;

  var css = document.createElement('style');
  css.textContent = '.pintado *,.pintado *:before,.pintado *:after{animation:none!important;transition:none!important}' +
    '.pintado .revelar{opacity:1;transform:none}.pintado .trancado .carta{opacity:.6}.pintado .petala{display:none}.pintado .carta:hover{transform:none;box-shadow:none}' +
    '#pintura{position:absolute;left:0;top:0;width:100%;overflow:hidden;pointer-events:none;z-index:4}' +
    '#pintura canvas{position:absolute;left:0;width:100%;display:block}' +
    '.pintura-janela{position:absolute;left:0;top:0;pointer-events:none;z-index:4}';
  document.head.appendChild(css);
  raiz.classList.add('pintado');

  var camada = document.createElement('div'); camada.id = 'pintura'; camada.setAttribute('aria-hidden', 'true');
  corpo.appendChild(camada);
  var janela = document.querySelector('dialog'), telaJanela = document.createElement('canvas');
  telaJanela.className = 'pintura-janela'; telaJanela.setAttribute('aria-hidden', 'true');
  janela.appendChild(telaJanela);
  var blocos = [];

  function px(v, base) { return v.indexOf('%') > -1 ? parseFloat(v) / 100 * base : parseFloat(v) || 0; }
  function raios(e, w) {
    return [e.borderTopLeftRadius, e.borderTopRightRadius, e.borderBottomRightRadius, e.borderBottomLeftRadius]
      .map(function (v) { return px(v.split(' ')[0], w); });
  }
  function transparente(c) { return !c || c === 'transparent' || /,\s*0\)$/.test(c); }
  function caixa(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function fonte(c, e) {
    c.font = e.fontStyle + ' ' + e.fontWeight + ' ' + e.fontSize + ' ' + e.fontFamily;
    c.letterSpacing = e.letterSpacing === 'normal' ? '0px' : e.letterSpacing;
    c.fillStyle = e.color; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  }
  function linhaBase(c, topo, altura) {
    var m = c.measureText('Mg'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
    return topo + (altura - a - d) / 2 + a;
  }
  function maiusculas(t, e) { return e.textTransform === 'uppercase' ? t.toUpperCase() : t; }

  function moldura(c, e, x, y, w, h) {
    var r = raios(e, w), fundo = e.backgroundColor;
    if (transparente(fundo) && e.boxShadow !== 'none') fundo = '#fffdf9';
    if (!transparente(fundo)) {
      c.save();
      var s = e.boxShadow.match(/(rgba?\([^)]*\)) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/);
      if (s) { c.shadowColor = s[1]; c.shadowOffsetX = s[2] * escala; c.shadowOffsetY = s[3] * escala; c.shadowBlur = s[4] * escala; }
      c.fillStyle = fundo; caixa(c, x, y, w, h, r); c.fill(); c.restore();
    }
    var lados = ['Top', 'Right', 'Bottom', 'Left'].map(function (l) {
      return { l: e['border' + l + 'Style'] === 'none' ? 0 : parseFloat(e['border' + l + 'Width']), cor: e['border' + l + 'Color'], tipo: e['border' + l + 'Style'] };
    });
    var iguais = lados.every(function (b) { return b.l === lados[0].l; });
    c.save();
    if (iguais && lados[0].l && !transparente(lados[0].cor)) {
      var b = lados[0].l; c.lineWidth = b; c.strokeStyle = lados[0].cor;
      if (lados[0].tipo === 'dashed') c.setLineDash([b * 3, b * 2]);
      caixa(c, x + b / 2, y + b / 2, w - b, h - b, r.map(function (v) { return Math.max(0, Math.min(v, w / 2) - b / 2); })); c.stroke();
    } else if (!iguais) {
      [[x, y, w, lados[0].l], [x + w - lados[1].l, y, lados[1].l, h], [x, y + h - lados[2].l, w, lados[2].l], [x, y, lados[3].l, h]]
        .forEach(function (q, i) { if (lados[i].l && !transparente(lados[i].cor)) { c.fillStyle = lados[i].cor; c.fillRect(q[0], q[1], q[2], q[3]); } });
    }
    c.restore();
  }

  function imagem(c, el, e, x, y, w, h) {
    if (!el.complete || !el.naturalWidth) return;
    var bl = parseFloat(e.borderLeftWidth) || 0, ix = x + bl, iy = y + bl, iw = w - 2 * bl, ih = h - 2 * bl;
    var nw = el.naturalWidth, nh = el.naturalHeight;
    var k = e.objectFit === 'contain' ? Math.min(iw / nw, ih / nh) : e.objectFit === 'cover' ? Math.max(iw / nw, ih / nh) : 0;
    var dw = k ? nw * k : iw, dh = k ? nh * k : ih, p = e.objectPosition.split(' ');
    var dx = ix + (iw - dw) * (parseFloat(p[0]) / 100), dy = iy + (ih - dh) * (parseFloat(p[1]) / 100);
    if (el.classList.contains('flor')) { // flores do topo: esmaecidas nas bordas
      var t = document.createElement('canvas'); t.width = Math.ceil(w * escala); t.height = Math.ceil(h * escala);
      var g = t.getContext('2d'); g.scale(escala, escala); g.drawImage(el, 0, 0, w, h);
      g.globalCompositeOperation = 'destination-in';
      var cx = el.classList.contains('d') ? w : 0;
      g.translate(cx, 0); g.scale(w * Math.SQRT2, h * Math.SQRT2);
      var grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      grad.addColorStop(0.48, '#000'); grad.addColorStop(0.74, 'rgba(0,0,0,0)');
      g.fillStyle = grad; g.fillRect(-1, -1, 2, 2);
      c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(t, x, y, w, h); c.restore();
      return;
    }
    c.save(); caixa(c, ix, iy, iw, ih, raios(e, w).map(function (v) { return Math.max(0, v - bl); })); c.clip();
    c.drawImage(el, dx, dy, dw, dh); c.restore();
  }

  function texto(c, no, e, ox, oy) {
    var re = /\S+/g, m, faixa = document.createRange();
    fonte(c, e);
    while ((m = re.exec(no.data))) {
      faixa.setStart(no, m.index); faixa.setEnd(no, m.index + m[0].length);
      var r = faixa.getClientRects()[0];
      if (r) c.fillText(maiusculas(m[0], e), r.left + ox, linhaBase(c, r.top + oy, r.height));
    }
  }

  // enfeites que no CSS são :before / :after
  function enfeites(c, el, e, x, y, w, h) {
    if (el.classList.contains('folha')) {
      c.save(); c.translate(x + 60, y); c.rotate(Math.PI / 4); c.fillStyle = e.backgroundColor; c.fillRect(-6, -6, 12, 12); c.restore();
    }
    if (el.tagName === 'LI' && el.parentNode.classList.contains('passos')) {
      var a = getComputedStyle(el, '::before'); fonte(c, a); c.textAlign = 'center';
      var n = Array.prototype.indexOf.call(el.parentNode.children, el) + 1, topo = y + parseFloat(e.paddingTop);
      c.fillText(String(n), x + w / 2, linhaBase(c, topo, parseFloat(a.fontSize) * 1.4));
    }
    if (el.classList.contains('feita')) {
      var d = getComputedStyle(el, '::after'); fonte(c, d); c.textAlign = 'right';
      c.fillText('✓', x + w - parseFloat(e.paddingRight), linhaBase(c, y, h));
    }
  }

  function campo(c, el, e, x, y, w, h) {
    var valor = el.value || el.placeholder;
    fonte(c, e); c.textAlign = 'center'; if (!el.value) c.fillStyle = '#77755a';
    c.fillText(valor, x + w / 2, linhaBase(c, y, h), w - 24);
  }

  function pintar(c, el, ox, oy, de, ate) {
    if (el === camada || el === telaJanela || /^(SCRIPT|STYLE)$/.test(el.tagName) || (el.tagName === 'DIALOG' && el !== janela)) return;
    var e = getComputedStyle(el);
    if (e.display === 'none' || e.visibility === 'hidden' || e.opacity === '0' || el.classList.contains('petala')) return;
    var r = el.getBoundingClientRect(), x = r.left + ox, y = r.top + oy, w = r.width, h = r.height;
    var visivel = y < ate + 60 && y + h > de - 60;
    c.save(); c.globalAlpha *= parseFloat(e.opacity);
    if (visivel && w && h) {
      moldura(c, e, x, y, w, h);
      if (el.tagName === 'IMG') imagem(c, el, e, x, y, w, h);
      if (el.tagName === 'INPUT' && el.type === 'text') campo(c, el, e, x, y, w, h);
      enfeites(c, el, e, x, y, w, h);
    }
    if (e.overflowY === 'hidden' && el !== corpo) { caixa(c, x, y, w, h, raios(e, w)); c.clip(); }
    for (var no = el.firstChild; no; no = no.nextSibling) {
      if (no.nodeType === 1) pintar(c, no, ox, oy, de, ate);
      else if (no.nodeType === 3 && visivel && no.data.trim()) texto(c, no, e, ox, oy);
    }
    c.restore();
  }

  function preparar(tela, w, h) {
    var pw = Math.ceil(w * escala), ph = Math.ceil(h * escala);
    if (tela.width !== pw || tela.height !== ph) { tela.width = pw; tela.height = ph; }
    tela.style.width = w + 'px'; tela.style.height = h + 'px';
    var c = tela.getContext('2d'); c.setTransform(escala, 0, 0, escala, 0, 0); return c;
  }

  function desenhar() {
    agendado = false;
    var largura = raiz.clientWidth, total = corpo.offsetHeight, qtd = Math.ceil(total / ALTURA);
    camada.style.height = total + 'px';
    while (blocos.length < qtd) { var t = document.createElement('canvas'); camada.appendChild(t); blocos.push({ tela: t, sujo: true }); }
    while (blocos.length > qtd) camada.removeChild(blocos.pop().tela);
    var de = window.scrollY - innerHeight, ate = window.scrollY + 2 * innerHeight;
    blocos.forEach(function (b, i) {
      var topo = i * ALTURA, alt = Math.min(ALTURA, total - topo);
      if (!b.sujo || topo > ate || topo + alt < de) return;
      b.tela.style.top = topo + 'px';
      var c = preparar(b.tela, largura, alt);
      c.fillStyle = '#fff'; c.fillRect(0, 0, largura, alt);
      c.save(); c.translate(0, -topo);
      Array.prototype.forEach.call(corpo.children, function (el) {
        if (el !== janela) pintar(c, el, window.scrollX, window.scrollY, topo, topo + alt);
      });
      c.restore(); b.sujo = false;
    });
    if (janela.open) {
      telaJanela.style.display = 'none';
      var w = janela.clientWidth, h = janela.scrollHeight;
      telaJanela.style.display = 'block';
      var c = preparar(telaJanela, w, h), r = janela.getBoundingClientRect();
      c.clearRect(0, 0, w, h);
      pintar(c, janela, -r.left, -r.top + janela.scrollTop, -1e5, 1e5);
      aneis(c, janela.querySelectorAll('.botao, label.foto'), -r.left, -r.top + janela.scrollTop, performance.now());
      agendar(); // mantém o anel dos botões em movimento
    }
  }

  // anel que se abre em volta do que é para tocar
  function aneis(c, alvos, ox, oy, agora) {
    Array.prototype.forEach.call(alvos, function (el, i) {
      var r = el.getBoundingClientRect();
      if (!r.width || r.bottom < -20 || r.top > innerHeight + 20) return;
      var p = (agora / 1900 + (i % 5) * 0.15) % 1, a = 14 * p;
      var raio = el.tagName === 'B' ? r.width / 2 : Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 14, r.height / 2);
      c.strokeStyle = 'rgba(128,96,44,' + (0.7 * (1 - p)) + ')'; c.lineWidth = 3;
      caixa(c, r.left + ox - a, r.top + oy - a, r.width + 2 * a, r.height + 2 * a, raio + a); c.stroke();
    });
  }

  var agendado = false;
  function agendar() { if (!agendado) { agendado = true; requestAnimationFrame(desenhar); } }
  function sujarTudo() { blocos.forEach(function (b) { b.sujo = true; }); agendar(); }
  function sujar(el) {
    if (!el || el === corpo) return sujarTudo();
    var r = el.getBoundingClientRect(), de = r.top + scrollY, ate = r.bottom + scrollY;
    if (!r.height) return sujarTudo();
    blocos.forEach(function (b, i) { if (i * ALTURA < ate && (i + 1) * ALTURA > de) b.sujo = true; });
    agendar();
  }
  new MutationObserver(function (lista) {
    lista.forEach(function (m) {
      var el = m.target.nodeType === 1 ? m.target : m.target.parentNode;
      if (!el || camada.contains(el) || el === telaJanela) return;
      if (janela.contains(el)) return agendar();
      sujar(el);
    });
  }).observe(corpo, { subtree: true, childList: true, characterData: true, attributes: true });
  if (window.ResizeObserver) new ResizeObserver(sujarTudo).observe(corpo);
  addEventListener('resize', sujarTudo);
  addEventListener('scroll', agendar, { passive: true });
  document.addEventListener('load', sujarTudo, true);
  document.addEventListener('input', agendar, true);
  document.addEventListener('change', agendar, true);
  janela.addEventListener('close', sujarTudo);
  if (document.fonts) { document.fonts.ready.then(sujarTudo); document.fonts.addEventListener('loadingdone', sujarTudo); }
  sujarTudo();

  // pétalas caindo, num canvas próprio por cima de tudo (fora do body, para não repintar o site)
  var ceu = document.createElement('canvas'); ceu.setAttribute('aria-hidden', 'true');
  ceu.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:5';
  raiz.appendChild(ceu);
  var petalas = [];
  for (var i = 0; i < 14; i++) petalas.push({ x: (i * 7 + Math.random() * 5) / 100, dura: 10 + Math.random() * 8, fase: Math.random() });
  (function cair(agora) {
    var w = raiz.clientWidth, h = innerHeight;
    if (ceu.width !== Math.ceil(w * escala) || ceu.height !== Math.ceil(h * escala)) preparar(ceu, w, h);
    var c = ceu.getContext('2d'); c.setTransform(escala, 0, 0, escala, 0, 0); c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(223,174,147,.92)';
    if (!janela.open) aneis(c, corpo.querySelectorAll('header .botao, .carta b'), 0, 0, agora || 0);
    petalas.forEach(function (p) {
      var t = ((agora || 0) / 1000 / p.dura + p.fase) % 1;
      c.save(); c.translate(p.x * w + 70 * t, -30 + (h * 1.1) * t); c.rotate(t * 420 * Math.PI / 180);
      caixa(c, -9, -7, 18, 14, [14, 0, 14, 0]); c.fill(); c.restore();
    });
    requestAnimationFrame(cair);
  })();
})();
