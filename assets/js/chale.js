/* Alpes Canela — página individual de chalé: conteúdo, galeria e calendário próprio. */
(function () {
  "use strict";
  var AC = window.AC, esc = AC.esc, $ = AC.$, $all = AC.$all;
  var slug = document.body.getAttribute("data-chale");
  var MONTHS_AHEAD = 18;

  /* ---------- datas (sempre no fuso local, ao meio-dia, para evitar saltos de horário) ---------- */
  function d0(y, m, d) { return new Date(y, m, d, 12); }
  function parseISO(s) { var p = String(s || "").slice(0, 10).split("-"); return p.length === 3 ? d0(+p[0], +p[1] - 1, +p[2]) : null; }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function addDays(d, n) { return d0(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function nights(a, b) { return Math.round((b - a) / 864e5); }
  function yes(v) { return v === true || v === "sim" || v === "true"; }
  function no(v) { return v === false || v === "nao" || v === "false"; }
  var today = (function () { var n = new Date(); return d0(n.getFullYear(), n.getMonth(), n.getDate()); })();

  /* ---------- disponibilidade: reservas diretas (manual) + Airbnb/Booking sincronizados ----------
     content/ocupacao/<chale>.json é gerado a cada 15 min pelo GitHub Actions
     (ferramentas/sincronizar-calendarios.mjs). */
  function loadAvailability() {
    var manual = AC.getJSON("/content/disponibilidade/" + slug + ".json").catch(function () { return { bloqueios: [] }; });
    var synced = AC.getJSON("/content/ocupacao/" + slug + ".json").catch(function () { return null; });
    return Promise.all([manual, synced]).then(function (res) {
      var m = res[0] || {}, s = res[1];
      var ranges = (m.bloqueios || []).slice();
      var source = ranges.length ? "manual" : "none";
      if (s && Array.isArray(s.bloqueios)) {
        ranges = ranges.concat(s.bloqueios);
        if (s.sincronizado) source = "sync";
      }
      var blocked = {};
      ranges.forEach(function (r) {
        var a = parseISO(r.inicio), b = parseISO(r.fim) || (a && addDays(a, 1));
        if (!a || !b) return;
        for (var d = a; d < b; d = addDays(d, 1)) blocked[iso(d)] = true; // noites ocupadas (a saída é livre)
      });
      return { blocked: blocked, source: source };
    });
  }

  /* ---------- calendário ---------- */
  function Calendar(root, opts) {
    this.root = root; this.blocked = opts.blocked; this.onChange = opts.onChange;
    this.start = null; this.end = null;
    this.view = d0(today.getFullYear(), today.getMonth(), 1);
    this.max = d0(today.getFullYear(), today.getMonth() + MONTHS_AHEAD, 1);
    this.render();
    var self = this;
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.hasAttribute("data-prev")) { self.view = d0(self.view.getFullYear(), self.view.getMonth() - 1, 1); self.render(); }
      else if (b.hasAttribute("data-next")) { self.view = d0(self.view.getFullYear(), self.view.getMonth() + 1, 1); self.render(); }
      else if (b.dataset.date) self.pick(parseISO(b.dataset.date));
    });
  }
  Calendar.prototype.isBlocked = function (d) { return !!this.blocked[iso(d)]; };
  Calendar.prototype.freeBetween = function (a, b) {
    for (var d = a; d < b; d = addDays(d, 1)) if (this.isBlocked(d)) return false;
    return true;
  };
  Calendar.prototype.canCheckout = function (d) {
    return this.start && !this.end && d > this.start && this.freeBetween(this.start, d);
  };
  Calendar.prototype.pick = function (d) {
    if (this.start && !this.end && d > this.start) {
      if (this.freeBetween(this.start, d)) this.end = d;
      else { this.start = this.isBlocked(d) ? null : d; this.end = null; }
    } else {
      this.start = this.isBlocked(d) ? null : d; this.end = null;
    }
    this.render();
    this.onChange(this.start, this.end);
  };
  Calendar.prototype.clear = function () { this.start = this.end = null; this.render(); this.onChange(null, null); };
  Calendar.prototype.month = function (first) {
    var y = first.getFullYear(), m = first.getMonth();
    var mon = first.toLocaleDateString("pt-BR", { month: "long" });
    var title = mon.charAt(0).toUpperCase() + mon.slice(1) + " " + y;
    var html = '<div class="cal__month"><h4>' + title + '</h4><div class="cal__grid" role="grid">';
    ["D", "S", "T", "Q", "Q", "S", "S"].forEach(function (w, i) {
      var full = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][i];
      html += '<div class="cal__dow" aria-label="' + full + '">' + w + "</div>";
    });
    for (var i = 0; i < first.getDay(); i++) html += "<div></div>";
    var days = new Date(y, m + 1, 0).getDate();
    for (var day = 1; day <= days; day++) {
      var d = d0(y, m, day), cls = ["cal__day"], dis = false, label = d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
      var blk = this.isBlocked(d);
      if (d < today) dis = true;
      if (blk) { cls.push("is-blocked"); label += ", indisponível"; if (!this.canCheckout(d)) dis = true; else label += " (disponível para saída)"; }
      if (+d === +today) cls.push("is-today");
      if (this.start && +d === +this.start) { cls.push("is-start"); label += ", entrada"; }
      if (this.end && +d === +this.end) { cls.push("is-end"); label += ", saída"; }
      if (this.start && this.end && d > this.start && d < this.end) cls.push("in-range");
      html += '<button type="button" class="' + cls.join(" ") + '" data-date="' + iso(d) + '" aria-label="' + label + '"' + (dis ? " disabled" : "") + ">" + day + "</button>";
    }
    return html + "</div></div>";
  };
  Calendar.prototype.render = function () {
    var next = d0(this.view.getFullYear(), this.view.getMonth() + 1, 1);
    var minView = d0(today.getFullYear(), today.getMonth(), 1);
    this.root.innerHTML =
      '<div class="cal__head"><button type="button" data-prev aria-label="Mês anterior"' + (this.view <= minView ? " disabled" : "") + '>←</button>' +
      '<span class="muted">' + (this.start && !this.end ? "Agora escolha a data de saída" : "Escolha a data de entrada") + "</span>" +
      '<button type="button" data-next aria-label="Próximo mês"' + (next >= this.max ? " disabled" : "") + ">→</button></div>" +
      '<div class="cal__months">' + this.month(this.view) + this.month(next) + "</div>";
  };

  /* ---------- planta simplificada do terreno ---------- */
  function plot(c) {
    var spots = {
      "fundos": { x: 70, y: 22, w: 80, h: 44 },
      "frente-esquerda": { x: 22, y: 112, w: 72, h: 40 },
      "frente-direita": { x: 126, y: 112, w: 72, h: 40 }
    };
    var names = { "fundos": "Chalé Family", "frente-esquerda": "Loft White", "frente-direita": "Loft Wood" };
    var svg = '<svg viewBox="0 0 220 190" role="img" aria-label="Posição do ' + esc(c.nome) + ' no terreno">' +
      '<rect x="6" y="6" width="208" height="160" fill="none" stroke="#8a9670" stroke-dasharray="3 3"/>' +
      '<text x="110" y="184" text-anchor="middle" font-size="9" letter-spacing="2" fill="#6b655c">RUA · FRENTE</text>';
    Object.keys(spots).forEach(function (k) {
      var s = spots[k], on = k === c.posicao;
      var bg = on ? (c.placa && c.placa.fundo) || "#111" : "none", fg = on ? (c.placa && c.placa.texto) || "#fff" : "#6b655c";
      svg += '<rect x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '" fill="' + esc(bg) + '" stroke="' + (on ? "#1c261e" : "#b9b09f") + '"/>' +
        '<text x="' + (s.x + s.w / 2) + '" y="' + (s.y + s.h / 2 + 3) + '" text-anchor="middle" font-size="8.5" letter-spacing="1" fill="' + esc(fg) + '">' + names[k].toUpperCase() + "</text>";
    });
    return svg + "</svg>";
  }

  /* ---------- galeria + lightbox ---------- */
  function gallery(c) {
    var box = $("#gallery"), imgs = (c.galeria || []).filter(function (g) { return AC.safeUrl(g.src); })
      .map(function (g) { return { src: AC.safeUrl(g.src), alt: g.alt }; });
    if (!imgs.length) {
      box.outerHTML = '<div class="gallery-empty">As fotos do ' + esc(c.nome) + ' chegam em breve. Enquanto isso, peça mais imagens ao anfitrião pelo WhatsApp.</div>';
      return;
    }
    box.innerHTML = imgs.map(function (g, i) {
      return '<button type="button" data-i="' + i + '" aria-label="Ampliar foto ' + (i + 1) + '"><img src="' + esc(g.src) + '" alt="' + esc(g.alt || c.nome) + '" loading="lazy"></button>';
    }).join("");
    var lb = $("#lightbox"), img = $("img", lb), cap = $("figcaption", lb), idx = 0, lastFocus;
    function show(i) { idx = (i + imgs.length) % imgs.length; img.src = imgs[idx].src; img.alt = imgs[idx].alt || ""; cap.textContent = (idx + 1) + " / " + imgs.length + (imgs[idx].alt ? " — " + imgs[idx].alt : ""); }
    function open(i) { lastFocus = document.activeElement; show(i); lb.classList.add("open"); document.body.style.overflow = "hidden"; $(".lb-close", lb).focus(); }
    function close() { lb.classList.remove("open"); document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
    box.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) open(+b.dataset.i); });
    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-prev", lb).addEventListener("click", function () { show(idx - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(idx - 1); else if (e.key === "ArrowRight") show(idx + 1);
    });
    var x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  /* ---------- montagem da página ---------- */
  function render(c, cfg, all) {
    var hero = $("#stay-hero-bg");
    if (AC.safeUrl(c.imagemCapa)) { hero.src = AC.safeUrl(c.imagemCapa); hero.alt = c.nome + " — hospedagem em meio à mata em Canela, Serra Gaúcha"; }
    $("#stay-placa").outerHTML = AC.placa(c);
    $("#stay-chamada").textContent = c.chamada || "";
    $("#stay-desc").innerHTML = (c.descricao || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");

    // ficha: só mostra o que foi informado; o que falta aparece como "a confirmar"
    var facts = [];
    var pend = '<span class="pending">Consulte o anfitrião</span>';
    facts.push(["Capacidade", c.capacidade ? esc(c.capacidade) + " pessoas" : pend]);
    if (c.suites) facts.push(["Suítes", esc(c.suites)]);
    if (c.camas) facts.push(["Camas", esc(c.camas)]);
    if (c.metragem) facts.push(["Área", esc(c.metragem) + " m²"]);
    if (yes(c.petFriendly)) facts.push(["Pets", "Aceita pets" + (c.taxaPet ? "<br><small class='muted'>" + esc(c.taxaPet) + "</small>" : "")]);
    if (no(c.petFriendly)) facts.push(["Pets", "Não aceita pets"]);
    if (yes(c.lareira)) facts.push(["Lareira", "Sim"]);
    var preco = c.preco || {};
    facts.push(["Valores", preco.aPartirDe ? "R$ " + esc(preco.aPartirDe) + " a diária" + (preco.observacao ? "<br><small class='muted'>" + esc(preco.observacao) + "</small>" : "") : pend]);
    if (cfg.checkin) facts.push(["Check-in", esc(cfg.checkin)]);
    if (cfg.checkout) facts.push(["Check-out", esc(cfg.checkout)]);
    if (c.minimoNoites) facts.push(["Estadia mínima", esc(c.minimoNoites) + " noites"]);
    var pg = cfg.pagamento || {};
    if (pg.pixChave) facts.push(["Pagamento", "Pix" + (pg.cartao ? " ou cartão de crédito (" + esc(pg.cartao) + ")" : "") +
      '<br><small class="muted">Valor total, depois da confirmação das datas. <a href="' + (window.AC_ROOT || "") + 'pagamento/index.html">Como pagar</a></small>']);
    var av = c.avaliacao || {};
    if (av.nota && av.total) {
      var avLink = AC.safeUrl(av.link);
      var avTxt = "★ " + esc(av.nota) + " · " + esc(av.total) + " avaliações" + (av.origem ? " no " + esc(av.origem) : "");
      facts.push(["Avaliação", avLink ? '<a href="' + esc(avLink) + '" target="_blank" rel="noopener">' + avTxt + "</a>" : avTxt]);
    }
    $("#facts").innerHTML = facts.map(function (f) { return "<li><span>" + f[0] + "</span><span>" + f[1] + "</span></li>"; }).join("");
    $("#plot").innerHTML = plot(c) + "<figcaption>" + esc(c.posicaoTexto || "") + "</figcaption>";

    $("#highlights").innerHTML = (c.destaques || []).map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("");
    $("#amenities").innerHTML = (c.comodidades || []).map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("");
    gallery(c);

    // outros chalés
    $("#others").innerHTML = all.filter(function (o) { return o.slug !== c.slug; }).map(function (o) {
      return '<a href="' + (window.AC_ROOT || "") + 'chales/' + o.slug + '/index.html"><div class="ph"><img src="' + esc(AC.safeUrl(o.imagemCapa) || (window.AC_ROOT || "") + "assets/img/samambaias-xaxim-mata.jpg") + '" alt="' + esc(o.nome) + ' em Canela" loading="lazy">' + AC.placa(o) + "</div><h3>" + esc(o.nome) + '</h3><p class="muted">' + esc(o.chamada || "") + "</p></a>";
    }).join("");

    // pets: campo só aparece se o chalé aceitar
    if (yes(c.petFriendly)) $("#pet-field").hidden = false;
  }

  function booking(c, cfg, avail) {
    var start = null, end = null;
    var sum = $("#sum"), wa = $("#req-wa"), reserve = $("#req-reserve"), warn = $("#req-warn");
    var form = $("#reserva-form");
    function guests() {
      var a = +$("#adultos").value, k = +$("#criancas").value;
      var s = a + (a === 1 ? " adulto" : " adultos");
      if (k) s += " e " + k + (k === 1 ? " criança" : " crianças");
      if ($("#pet") && $("#pet").checked) s += ", com pet";
      return s;
    }
    function message() {
      if (start && end) {
        var n = nights(start, end);
        return "Olá! Gostaria de consultar a disponibilidade do *" + c.nome + "* de " + AC.fmtDate(start) + " a " + AC.fmtDate(end) +
          " (" + n + (n === 1 ? " noite" : " noites") + "), para " + guests() + ". Vi pelo site do Alpes Canela.";
      }
      return "Olá! Gostaria de consultar datas disponíveis para o *" + c.nome + "* (" + guests() + "). Vi pelo site do Alpes Canela.";
    }
    function update(s, e) {
      start = s; end = e;
      var n = s && e ? nights(s, e) : 0;
      sum.innerHTML =
        "<li><span>Entrada</span><span>" + (s ? AC.fmtDate(s) : "—") + "</span></li>" +
        "<li><span>Saída</span><span>" + (e ? AC.fmtDate(e) : "—") + "</span></li>" +
        "<li><span>Noites</span><span>" + (n || "—") + "</span></li>";
      warn.textContent = c.minimoNoites && n && n < c.minimoNoites ? "Atenção: a estadia mínima neste chalé é de " + c.minimoNoites + " noites." : "";
      wa.href = AC.waLink(cfg, message());
      if (form) {
        form.elements.entrada.value = s ? iso(s) : "";
        form.elements.saida.value = e ? iso(e) : "";
        form.elements.hospedes.value = guests();
      }
    }
    var cal = new Calendar($("#calendar"), { blocked: avail.blocked, onChange: update });
    $("#cal-clear").addEventListener("click", function () { cal.clear(); });
    $all("#adultos, #criancas, #pet").forEach(function (el) { if (el) el.addEventListener("change", function () { update(start, end); }); });
    update(null, null);

    var link = AC.safeUrl(c.linkReserva);
    if (link) { reserve.href = link; reserve.target = "_blank"; reserve.rel = "noopener"; reserve.textContent = "Reservar agora"; }
    else if (cfg.envioFormulario !== "netlify") reserve.hidden = true; // sem envio por e-mail, o WhatsApp é o caminho
    else reserve.addEventListener("click", function (e) {
      e.preventDefault();
      var box = $("#solicitar"); box.hidden = false;
      box.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(function () { form.elements.nome.focus(); }, 500);
    });

    var hint = $("#cal-source");
    hint.textContent = avail.source === "sync"
      ? "Datas riscadas já estão ocupadas (calendário sincronizado). A reserva só vale depois da confirmação do anfitrião."
      : avail.source === "manual"
        ? "Datas riscadas já estão ocupadas. A disponibilidade final e os valores são confirmados pelo anfitrião."
        : "Escolha as datas que você quer e envie a consulta. O anfitrião confirma a disponibilidade e os valores. Nada é reservado automaticamente.";
  }

  document.addEventListener("DOMContentLoaded", function () {
    Promise.all([AC.getJSON("/content/chales/" + slug + ".json"), AC.config, AC.loadChales(), loadAvailability()])
      .then(function (r) {
        var c = r[0], cfg = r[1];
        render(c, cfg, r[2]);
        booking(c, cfg, r[3]);
        AC.reveals();
        // vídeos do Instagram marcados para este chalé
        AC.getJSON("/content/reels.json").then(function (d) {
          var mine = (d.itens || []).filter(function (i) { return i.chale === slug || i.chale === "todos"; });
          var html = mine.map(AC.igEmbed).join("");
          if (!html) return;
          $("#stay-reels-list").innerHTML = html;
          $("#stay-reels").hidden = false;
          AC.loadIgScript();
        }).catch(function () {});
      })
      .catch(function (err) {
        console.error(err);
        $("#stay-desc").innerHTML = '<p>Não foi possível carregar as informações agora. Fale com o anfitrião pelo WhatsApp.</p>';
      });
  });
})();
