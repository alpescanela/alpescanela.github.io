/* Alpes Canela — script comum a todas as páginas.
   Todo o conteúdo editável vem de /content/*.json (editados pelo painel /admin). */
(function () {
  "use strict";

  // Endereço antigo (GitHub Pages): leva para a mesma página no endereço oficial.
  if (window.location.hostname === "alpescanela.github.io") {
    window.location.replace("https://alpescanela.pages.dev" + window.location.pathname + window.location.search + window.location.hash);
    return;
  }

  var CHALES = ["family", "loft-white", "loft-wood"];
  var cache = {};

  /* ---------- utilitários ---------- */
  function getJSON(path) {
    if (!cache[path]) {
      cache[path] = fetch(path.charAt(0) === "/" ? (window.AC_ROOT || "") + path.slice(1) : path, { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error(path + " " + r.status);
        return r.json();
      });
    }
    return cache[path];
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) {
    u = String(u || "").trim();
    if (/^\/(?!\/)/.test(u)) return (window.AC_ROOT || "") + u.slice(1); return /^https?:\/\//i.test(u) ? u : "";
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function waLink(cfg, msg) {
    var num = String(cfg.whatsapp || "").replace(/\D/g, "");
    var text = encodeURIComponent(msg || cfg.whatsappMensagemPadrao || "Olá!");
    return "https://wa.me/" + num + "?text=" + text;
  }
  function igUrl(cfg) {
    var h = String(cfg.instagram || "").trim();
    if (!h) return "";
    if (/^https?:\/\//i.test(h)) return h;
    return "https://www.instagram.com/" + h.replace(/^@/, "") + "/";
  }
  function igHandle(cfg) {
    var h = String(cfg.instagram || "").trim();
    if (!h) return "";
    var m = h.match(/instagram\.com\/([^/?#]+)/i);
    return "@" + (m ? m[1] : h.replace(/^@/, ""));
  }
  function fmtDate(d) {
    return d ? d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  }
  function km(a, b) {
    var R = 6371, toR = Math.PI / 180;
    var dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function hasCoords(loc) { return loc && typeof loc.lat === "number" && typeof loc.lng === "number"; }

  var ICON = {
    wa: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor"><path d="M16.04 3C9.4 3 4 8.38 4 15c0 2.12.56 4.18 1.62 6L4 29l8.2-1.6A12 12 0 0 0 16.04 27C22.66 27 28 21.62 28 15S22.66 3 16.04 3Zm0 21.8c-1.8 0-3.56-.48-5.1-1.4l-.36-.22-4.86.95.98-4.72-.24-.38A9.75 9.75 0 0 1 6.2 15c0-5.42 4.42-9.82 9.84-9.82 5.42 0 9.8 4.4 9.8 9.82s-4.38 9.8-9.8 9.8Zm5.4-7.34c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.45.13-.6.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.03 1.01-1.03 2.47s1.06 2.86 1.2 3.06c.15.2 2.08 3.18 5.04 4.46.7.3 1.25.48 1.68.62.7.22 1.35.19 1.86.12.57-.09 1.75-.72 2-1.41.24-.7.24-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>'
  };

  /* ---------- elementos ligados à configuração ---------- */
  function applyConfig(cfg) {
    // Links de WhatsApp: data-wa="mensagem opcional"
    $all("[data-wa]").forEach(function (a) {
      a.href = waLink(cfg, a.getAttribute("data-wa") || "");
      a.target = "_blank"; a.rel = "noopener";
    });
    // Instagram
    var ig = igUrl(cfg);
    $all("[data-ig]").forEach(function (a) {
      if (ig) { a.href = ig; a.target = "_blank"; a.rel = "noopener"; }
      else a.hidden = true;
    });
    $all("[data-ig-soft]").forEach(function (a) {
      if (ig) { a.href = ig; a.target = "_blank"; a.rel = "noopener"; }
      else { a.removeAttribute("href"); }
    });
    $all("[data-ig-handle]").forEach(function (el) { if (igHandle(cfg)) el.textContent = igHandle(cfg); });
    // Vídeo de destaque opcional no topo da home
    var hm = $("#hero-media"), vid = safeUrl(cfg.heroVideo);
    if (hm && vid && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var img = $(".m1", hm), v = document.createElement("video");
      v.className = "m1"; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute("playsinline", ""); v.poster = img.src; v.src = vid;
      v.style.objectFit = "cover";
      hm.replaceChild(v, img);
    }
    // Campos de texto simples: data-cfg="email" etc.
    $all("[data-cfg]").forEach(function (el) {
      var v = cfg[el.getAttribute("data-cfg")];
      if (v) el.textContent = v; else if (el.hasAttribute("data-cfg-hide")) el.closest(el.getAttribute("data-cfg-hide")).hidden = true;
    });
    $all("[data-cfg-mail]").forEach(function (a) {
      if (cfg.email) { a.href = "mailto:" + cfg.email; a.textContent = cfg.email; } else a.closest("li").hidden = true;
    });
    $all("[data-cfg-phone]").forEach(function (el) {
      var n = String(cfg.whatsapp || "").replace(/\D/g, "");
      if (n) el.textContent = "+" + n.replace(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/, "$1 ($2) $3-$4");
    });
    $all("[data-cfg-maps]").forEach(function (a) {
      var u = safeUrl(cfg.googleMapsLink);
      if (!u && hasCoords(cfg.localizacao)) u = "https://www.google.com/maps/search/?api=1&query=" + cfg.localizacao.lat + "," + cfg.localizacao.lng;
      if (u) { a.href = u; a.target = "_blank"; a.rel = "noopener"; }
    });
    $all("[data-cfg-address]").forEach(function (el) {
      el.textContent = cfg.endereco ? cfg.endereco + " — " + cfg.cidade + "/" + cfg.estado : cfg.cidade + " · Serra Gaúcha · " + cfg.estado;
    });
  }

  function floatingWhatsApp(cfg) {
    var a = document.createElement("a");
    a.className = "wa-float";
    var msg = document.body.getAttribute("data-wa-msg") || cfg.whatsappMensagemPadrao;
    a.href = waLink(cfg, msg);
    a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", "Falar com o anfitrião pelo WhatsApp");
    a.innerHTML = ICON.wa + '<span class="tip">Fale com o anfitrião</span>';
    document.body.appendChild(a);
  }

  /* ---------- cabeçalho, menu, animações ---------- */
  function header() {
    var h = $(".site-header");
    if (!h) return;
    var onScroll = function () { h.classList.toggle("is-solid", window.scrollY > 60); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    var t = $(".menu-toggle");
    if (t) t.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      t.setAttribute("aria-expanded", open);
    });
    $all(".nav a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("menu-open"); if (t) t.setAttribute("aria-expanded", "false"); });
    });
  }
  function reveals() {
    var els = $all(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }
  function observeNew(root) {
    $all(".reveal", root).forEach(function (e) { e.classList.add("is-in"); });
  }

  /* ---------- diálogo "consultar disponibilidade" ---------- */
  function picker() {
    var d = $("#picker");
    if (!d) return;
    $all("[data-open-picker]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        if (typeof d.showModal === "function") d.showModal(); else location.hash = "chales";
      });
    });
    $(".picker__close", d).addEventListener("click", function () { d.close(); });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  }

  /* ---------- chalés na home ---------- */
  function loadChales() {
    return Promise.all(CHALES.map(function (s) { return getJSON("/content/chales/" + s + ".json"); }));
  }
  function placa(c) {
    var p = c.placa || {};
    return '<span class="placa" style="background:' + esc(p.fundo || "#111") + ";color:" + esc(p.texto || "#fff") + '">' + esc(c.nome) + "</span>";
  }
  function renderStays(list) {
    var box = $("#stays-list");
    if (!box) return;
    box.innerHTML = list.map(function (c) {
      var url = (window.AC_ROOT || "") + "chales/" + c.slug + "/index.html";
      var img = safeUrl(c.imagemCapa) || (window.AC_ROOT || "") + "assets/img/samambaias-xaxim-mata.jpg";
      var tags = (c.destaques || []).slice(0, 4).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
      return '<article class="stay reveal">' +
        '<a class="stay__media" href="' + url + '" aria-label="Conhecer o ' + esc(c.nome) + '">' +
        '<img src="' + esc(img) + '" alt="' + esc(c.nome + " — hospedagem em meio à natureza em Canela") + '" loading="lazy"></a>' +
        '<div class="stay__body">' + placa(c) +
        "<h3>" + esc(c.nome) + "</h3>" +
        '<p class="chamada">' + esc(c.chamada) + "</p>" +
        '<p class="muted">' + esc(c.resumo) + "</p>" +
        '<ul class="stay__tags">' + tags + "</ul>" +
        stayPrice(c) +
        '<div class="stay__actions"><a class="btn btn--dark" href="' + url + '">Conhecer o ' + esc(c.nome) + "</a>" +
        '<a class="link-arrow" href="' + url + '#disponibilidade">Consultar preço e datas</a></div>' +
        "</div></article>";
    }).join("");
    reveals();
  }
  function stayPrice(c) {
    var p = (c.preco || {}).aPartirDe, bits = [];
    if (c.capacidade) bits.push("até " + esc(c.capacidade) + " pessoas");
    if (c.minimoNoites) bits.push("mínimo " + esc(c.minimoNoites) + " noites");
    if (!p && !bits.length) return "";
    return '<p class="stay__price">' + (p ? "<strong>R$ " + esc(p) + "</strong> a diária" : "Valores sob consulta") +
      (bits.length ? '<span> · ' + bits.join(" · ") + "</span>" : "") + "</p>";
  }
  function renderLareira(list) {
    var li = $("#moment-lareira");
    if (!li) return;
    var com = list.filter(function (c) { return c.lareira === true || c.lareira === "sim"; }).map(function (c) { return c.nome; });
    if (com.length) {
      li.hidden = false;
      $("span", li).textContent = "Nos dias frios, o calor da lareira e o som da chuva lá fora. Disponível no " + com.join(" e no ") + ".";
    }
  }

  /* ---------- natureza: avistamentos reais ---------- */
  function renderSightings(data) {
    var box = $("#sightings");
    if (!box) return;
    var it = (data.avistamentos || []).filter(function (a) { return a.nome; });
    if (!it.length) return;
    box.hidden = false;
    $(".sightings", box).innerHTML = it.map(function (a) {
      var img = safeUrl(a.foto);
      return "<figure>" + (img ? '<img src="' + esc(img) + '" alt="' + esc(a.nome + " fotografado no Alpes Canela") + '" loading="lazy">' : "") +
        "<figcaption><strong>" + esc(a.nome) + "</strong>" + (a.data ? " · " + esc(a.data) : "") + (a.nota ? "<br><span class='muted'>" + esc(a.nota) + "</span>" : "") + "</figcaption></figure>";
    }).join("");
  }

  /* ---------- Instagram / Reels ---------- */
  function renderReels(data, cfg) {
    var box = $("#reels");
    if (!box) return;
    var items = (data.itens || []).filter(function (i) { return /instagram\.com\/(reel|p|tv)\//i.test(i.url || ""); });
    if (!items.length) return; // mantém a galeria de fotos já presente no HTML
    // os vídeos entram primeiro; as fotos completam a faixa até 4 itens
    var tiles = $all(".reel-tile", box);
    box.innerHTML = items.map(igEmbed).join("");
    tiles.slice(0, Math.max(0, 4 - items.length)).forEach(function (t) { box.appendChild(t); });
    loadIgScript();
  }
  function reelUrl(url) {
    var m = String(url || "").match(/instagram\.com\/(reel|p|tv)\/([A-Za-z0-9_-]+)/i);
    return m ? "https://www.instagram.com/" + m[1].toLowerCase() + "/" + m[2] + "/" : "";
  }
  function igEmbed(i) {
    var u = reelUrl(i.url);
    if (!u) return "";
    return '<div class="reel-embed"><blockquote class="instagram-media" data-instgrm-permalink="' + esc(u) + '?utm_source=ig_embed" data-instgrm-version="14" style="background:#fff;border:0;margin:0;max-width:540px;min-width:260px;width:100%">' +
      '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(i.legenda || "Ver no Instagram") + "</a></blockquote>" +
      // músicas do catálogo do Instagram ficam mudas fora do app: oferece o vídeo com som lá
      (i.musicaLicenciada ? '<a class="reel-embed__som" href="' + esc(u) + '" target="_blank" rel="noopener">&#128266; Ouvir com som no Instagram</a>' : "") +
      "</div>";
  }
  function loadIgScript() {
    if (window.instgrm && window.instgrm.Embeds) { window.instgrm.Embeds.process(); return; }
    if ($("#ig-embed-js")) return;
    var s = document.createElement("script");
    s.id = "ig-embed-js"; s.async = true; s.src = "https://www.instagram.com/embed.js";
    document.body.appendChild(s);
  }

  /* ---------- depoimentos ---------- */
  function renderReviews(data, cfg) {
    var box = $("#reviews");
    if (!box) return;
    var sumBox = $("#reviews-summary");
    var res = (data.resumos || []).filter(function (r) { return r.nota && r.total; });
    if (sumBox && res.length) {
      sumBox.innerHTML = res.map(function (r) {
        var link = safeUrl(r.link);
        return '<div class="rating"><div class="rating__score"><span class="rating__star" aria-hidden="true">★</span>' + esc(r.nota) + '</div>' +
          '<div class="rating__info"><strong>' + esc(r.total) + " avaliações no " + esc(r.origem || "") + (r.chale ? " · " + esc(r.chale) : "") + "</strong>" +
          ((r.selos || []).length ? "<ul>" + r.selos.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "") +
          (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">Ver todas as avaliações no ' + esc(r.origem || "anúncio") + " →</a>" : "") +
          "</div></div>";
      }).join("");
      sumBox.hidden = false;
    }
    var it =(data.itens || []).filter(function (d) { return d.texto && d.nome && d.autorizado !== false; });
    var empty = $("#reviews-empty");
    if (!it.length) {
      if (empty) {
        empty.hidden = false;
        var g = safeUrl(cfg.googleAvaliacoesLink), ab = safeUrl(cfg.airbnbPerfilLink);
        var acts = $(".actions", empty);
        if (g) acts.insertAdjacentHTML("beforeend", '<a class="btn btn--dark" target="_blank" rel="noopener" href="' + esc(g) + '">Avaliações no Google</a>');
        if (ab) acts.insertAdjacentHTML("beforeend", '<a class="btn btn--dark" target="_blank" rel="noopener" href="' + esc(ab) + '">Avaliações no Airbnb</a>');
      }
      return;
    }
    box.innerHTML = it.map(function (d) {
      var n = Math.max(0, Math.min(5, Math.round(Number(d.nota) || 0)));
      var foto = safeUrl(d.foto);
      return '<figure class="review reveal' + (String(d.texto).length > 220 ? " review--long" : "") + '">' + (n ? '<div class="stars" aria-label="Nota ' + n + ' de 5">' + "★★★★★".slice(0, n) + "</div>" : "") +
        "<blockquote>“" + esc(d.texto) + "”</blockquote><figcaption>" +
        (foto ? '<img src="' + esc(foto) + '" alt="" loading="lazy">' : "") +
        "<span>" + esc(d.nome) + (d.chale ? " · " + esc(d.chale) : "") + (d.origem ? " · " + esc(d.origem) : "") + (d.data ? " · " + esc(d.data) : "") + "</span></figcaption></figure>";
    }).join("");
    observeNew(box);
    var LIMIT = window.innerWidth < 700 ? 3 : 6, figs = $all(".review", box);
    if (figs.length > LIMIT) {
      figs.slice(LIMIT).forEach(function (f) { f.hidden = true; });
      box.insertAdjacentHTML("afterend", '<div class="reviews-more"><button type="button" class="btn btn--dark">Mostrar mais avaliações (' + (figs.length - LIMIT) + ")</button></div>");
      var more = box.nextElementSibling;
      $("button", more).addEventListener("click", function () {
        figs.forEach(function (f) { f.hidden = false; f.classList.add("is-in"); });
        more.remove();
      });
    }
  }

  /* ---------- mapa do entorno ---------- */
  var CAT = { atracao: "Atrações", parque: "Parques e natureza", centro: "Centro", servico: "Serviços úteis", restaurante: "Restaurantes", cafe: "Cafés", mercado: "Supermercados" };
  function renderMap(data, cfg) {
    var el = $("#map");
    if (!el || typeof L === "undefined") return;
    var home = hasCoords(cfg.localizacao) ? cfg.localizacao : null;
    var pts = (data.pontos || []).filter(function (p) { return typeof p.lat === "number" && typeof p.lng === "number"; });

    var map = L.map(el, { scrollWheelZoom: false, attributionControl: true, zoomControl: false });
    L.control.zoom({ zoomInTitle: "Aproximar o mapa", zoomOutTitle: "Afastar o mapa" }).addTo(map);
    // botões de zoom: o Leaflet usa <a href="#">; viram botões de verdade para leitores de tela e teclado
    $all(".leaflet-control-zoom a", el).forEach(function (a) {
      a.setAttribute("role", "button");
      a.setAttribute("aria-label", a.title);
      a.addEventListener("keydown", function (e) { if (e.key === " ") { e.preventDefault(); a.click(); } });
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    var markers = [], bounds = [];
    if (home) {
      L.marker([home.lat, home.lng], { icon: L.divIcon({ className: "", html: '<div class="pin pin--home"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }), zIndexOffset: 1000 })
        .addTo(map).bindPopup("<strong>Alpes Canela</strong><br>Você está aqui.");
      bounds.push([home.lat, home.lng]);
    }
    pts.forEach(function (p) {
      var dist = home ? km(home, p) : null;
      p._dist = dist;
      var dir = home ? "https://www.google.com/maps/dir/?api=1&origin=" + home.lat + "," + home.lng + "&destination=" + p.lat + "," + p.lng
        : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.nome + ", " + (p.cidade || "Canela") + " RS");
      var m = L.marker([p.lat, p.lng], { icon: L.divIcon({ className: "", html: '<div class="pin pin--' + esc(p.categoria) + '"></div>', iconSize: [14, 14], iconAnchor: [7, 7] }) })
        .bindPopup("<strong>" + esc(p.nome) + "</strong><br>" + esc(p.descricao || "") +
          (dist != null ? "<br><em>≈ " + dist.toFixed(1).replace(".", ",") + " km em linha reta</em>" : "") +
          '<br><a href="' + dir + '" target="_blank" rel="noopener">Como chegar →</a>');
      m.addTo(map); m._cat = p.categoria; m._p = p;
      markers.push(m); bounds.push([p.lat, p.lng]);
    });
    if (bounds.length) map.fitBounds(bounds, { padding: [30, 30] }); else map.setView([-29.3637, -50.8092], 13);

    var hint = $("#map-hint");
    if (hint) hint.hidden = !!home;

    // filtros + lista
    var filt = $("#poi-filters"), list = $("#poi-list");
    if (!filt || !list) return;
    var cats = ["todos"].concat(Object.keys(CAT).filter(function (c) { return pts.some(function (p) { return p.categoria === c; }); }));
    var current = "todos", expanded = false, SHORT = 5;
    filt.innerHTML = cats.map(function (c) {
      return '<button type="button" data-cat="' + c + '" aria-pressed="' + (c === current) + '">' + (c === "todos" ? "Todos" : CAT[c]) + "</button>";
    }).join("");
    function draw() {
      var shown = markers.filter(function (m) { return current === "todos" || m._cat === current; });
      markers.forEach(function (m) { if (shown.indexOf(m) >= 0) m.addTo(map); else map.removeLayer(m); });
      var sorted = shown.slice().sort(function (a, b) { return (a._p._dist || 0) - (b._p._dist || 0); });
      if (!home) sorted = shown;
      // no celular, a lista começa curta
      var cut = !expanded && window.innerWidth < 700 && sorted.length > SHORT;
      var visible = cut ? sorted.slice(0, SHORT) : sorted;
      list.innerHTML = visible.map(function (m, i) {
        var p = m._p;
        return '<li><button type="button" data-i="' + markers.indexOf(m) + '"><strong>' + esc(p.nome) + '</strong><span class="poi-meta">' + esc(CAT[p.categoria] || "") + " · " + esc(p.cidade || "") + "</span>" +
          (p._dist != null ? '<span class="poi-dist">≈ ' + p._dist.toFixed(1).replace(".", ",") + " km</span>" : "") + "</button></li>";
      }).join("") + (cut ? '<li class="poi-more"><button type="button" data-more>Ver todos os ' + sorted.length + " pontos</button></li>" : "");
    }
    filt.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      current = b.getAttribute("data-cat");
      $all("button", filt).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      draw();
    });
    list.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-more")) { expanded = true; draw(); return; }
      var m = markers[+b.getAttribute("data-i")];
      map.setView(m.getLatLng(), 15); m.openPopup();
      if (window.innerWidth < 900) el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    draw();
  }

  /* ---------- atrações (página Conheça Canela) ---------- */
  function renderAttractions(data) {
    var box = $("#attractions");
    if (!box) return;
    var pts = (data.pontos || []).filter(function (p) { return p.categoria === "atracao" || p.categoria === "parque"; });
    pts.sort(function (a, b) { return (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0); });
    box.innerHTML = pts.map(function (p) {
      var img = safeUrl(p.imagem);
      var link = safeUrl(p.link) || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.nome + ", " + (p.cidade || "Canela") + " RS");
      return '<li class="reveal">' + (img ? '<img src="' + esc(img) + '" alt="' + esc(p.nome + ", " + p.cidade) + '" loading="lazy">' : "") +
        '<span class="city">' + esc(p.cidade || "") + "</span><h3>" + esc(p.nome) + "</h3><p>" + esc(p.descricao || "") + "</p>" +
        '<a class="link-arrow" target="_blank" rel="noopener" href="' + esc(link) + '">' + (p.link ? "Saiba mais" : "Ver no mapa") + "</a></li>";
    }).join("");
    observeNew(box);
  }

  /* ---------- formulários (Netlify Forms + alternativa via WhatsApp) ---------- */
  function encodeForm(form) {
    var fd = new FormData(form), p = new URLSearchParams();
    fd.forEach(function (v, k) { p.append(k, v); });
    return p.toString();
  }
  function formToMessage(form) {
    var f = form.elements, lines = ["Olá! Vim pelo site do Alpes Canela."];
    function v(n) { return f[n] && f[n].value ? f[n].value.trim() : ""; }
    if (v("chale")) lines.push("Hospedagem: " + v("chale"));
    var e = v("entrada"), s = v("saida");
    if (e || s) lines.push("Datas: " + (e ? fmtDate(new Date(e + "T12:00")) : "?") + " a " + (s ? fmtDate(new Date(s + "T12:00")) : "?"));
    if (v("hospedes")) lines.push("Hóspedes: " + v("hospedes"));
    if (v("nome")) lines.push("Nome: " + v("nome"));
    if (v("mensagem")) lines.push(v("mensagem"));
    return lines.join("\n");
  }
  // O formulário só envia por e-mail quando o site está na Netlify (config "envioFormulario": "netlify").
  // No GitHub Pages ele abre o WhatsApp com a mensagem pronta.
  function formMode(cfg) { return cfg.envioFormulario === "netlify" ? "netlify" : "whatsapp"; }
  function openWhatsApp(url) {
    var w = window.open(url, "_blank", "noopener");
    if (!w) location.href = url;
  }
  function forms(cfg) {
    var mode = formMode(cfg);
    $all("form[data-netlify]").forEach(function (form) {
      var status = $(".form__status", form);
      var waBtn = $("[data-form-wa]", form);
      var submit = $("[type=submit]", form);
      if (mode === "whatsapp") {
        if (waBtn) waBtn.remove();
        waBtn = null;
        submit.className = "btn btn--wa";
        submit.textContent = "Enviar pelo WhatsApp";
        $all("input[type=email], input[type=tel]", form).forEach(function (i) { i.required = false; i.closest(".field").hidden = true; });
      }
      if (waBtn) waBtn.addEventListener("click", function () { openWhatsApp(waLink(cfg, formToMessage(form))); });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var e1 = form.elements.entrada, s1 = form.elements.saida;
        if (e1 && s1 && e1.value && s1.value && s1.value <= e1.value) {
          status.className = "form__status err"; status.textContent = "A data de saída precisa ser depois da data de entrada."; return;
        }
        if (mode === "whatsapp") {
          openWhatsApp(waLink(cfg, formToMessage(form)));
          status.className = "form__status ok";
          status.textContent = "Abrimos o WhatsApp com a sua mensagem pronta. É só tocar em enviar. Lembre: é uma consulta, e não uma reserva confirmada.";
          return;
        }
        var btn = $("[type=submit]", form); btn.disabled = true;
        status.className = "form__status"; status.textContent = "Enviando…";
        fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: encodeForm(form) })
          .then(function (r) {
            if (!r.ok) throw new Error(r.status);
            form.reset();
            status.className = "form__status ok";
            status.textContent = "Mensagem enviada. O anfitrião responde assim que possível. Esta é uma solicitação, e não uma reserva confirmada.";
          })
          .catch(function () {
            status.className = "form__status err";
            status.textContent = "Não foi possível enviar agora. Use o botão do WhatsApp: sua mensagem já vai preenchida.";
          })
          .then(function () { btn.disabled = false; });
      });
    });
    // datas mínimas = hoje
    var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    $all('input[type="date"]').forEach(function (i) { i.min = today.toISOString().slice(0, 10); });
  }

  /* ---------- inicialização ---------- */
  var ready = getJSON("/content/config.json").catch(function () { return {}; });
  window.AC = { getJSON: getJSON, esc: esc, safeUrl: safeUrl, waLink: waLink, fmtDate: fmtDate, placa: placa, loadChales: loadChales, config: ready, reveals: reveals, $: $, $all: $all, CHALES: CHALES, igEmbed: igEmbed, loadIgScript: loadIgScript };

  document.addEventListener("DOMContentLoaded", function () {
    header(); reveals(); picker();
    var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
    ready.then(function (cfg) {
      applyConfig(cfg);
      floatingWhatsApp(cfg);
      forms(cfg);
      if ($("#stays-list") || $("#moment-lareira")) loadChales().then(function (l) { renderStays(l); renderLareira(l); }).catch(console.error);
      if ($("#sightings")) getJSON("/content/natureza.json").then(renderSightings).catch(console.error);
      if ($("#reels")) getJSON("/content/reels.json").then(function (d) { renderReels(d, cfg); }).catch(console.error);
      if ($("#reviews")) getJSON("/content/depoimentos.json").then(function (d) { renderReviews(d, cfg); }).catch(console.error);
      if ($("#map") || $("#attractions")) getJSON("/content/entorno.json").then(function (d) { renderMap(d, cfg); renderAttractions(d); }).catch(console.error);
    });
  });
})();
