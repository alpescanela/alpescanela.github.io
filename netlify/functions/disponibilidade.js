/*
 * Sincronização de calendários (iCal) — Netlify Function.
 *
 * GET /.netlify/functions/disponibilidade?chale=loft-wood
 *
 * Lê /content/disponibilidade/<chale>.json, baixa os links iCal cadastrados no painel
 * (Airbnb, Booking.com ou outro gerenciador) e devolve as noites ocupadas:
 *   { sincronizado: true, bloqueios: [{ inicio: "2027-01-10", fim: "2027-01-12" }] }
 * "fim" é a data de saída (a noite de "fim" fica livre), igual ao padrão iCal.
 *
 * Segurança: só baixa as URLs gravadas no arquivo do próprio site (nunca uma URL vinda
 * do visitante), só aceita https e só responde para os três chalés conhecidos.
 */
const CHALES = ["family", "loft-white", "loft-wood"];

function parseICal(text) {
  const lines = text.replace(/\r\n[ \t]/g, "").split(/\r?\n/); // desfaz linhas dobradas
  const out = [];
  let ev = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") ev = {};
    else if (line === "END:VEVENT") { if (ev && ev.inicio) out.push(ev); ev = null; }
    else if (ev) {
      const m = line.match(/^(DTSTART|DTEND)[^:]*:(\d{4})(\d{2})(\d{2})/);
      if (m) ev[m[1] === "DTSTART" ? "inicio" : "fim"] = `${m[2]}-${m[3]}-${m[4]}`;
    }
  }
  return out.map((e) => ({ inicio: e.inicio, fim: e.fim || e.inicio }));
}

exports.handler = async (event) => {
  const slug = (event.queryStringParameters || {}).chale;
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=900" };
  if (!CHALES.includes(slug)) return { statusCode: 400, headers, body: JSON.stringify({ erro: "chalé inválido" }) };

  const base = process.env.URL || `https://${event.headers.host}`;
  let cfg;
  try {
    const r = await fetch(`${base}/content/disponibilidade/${slug}.json`);
    cfg = await r.json();
  } catch (e) {
    return { statusCode: 200, headers, body: JSON.stringify({ sincronizado: false, bloqueios: [] }) };
  }

  const urls = Object.values(cfg.ical || {}).filter((u) => typeof u === "string" && /^https:\/\//i.test(u.trim()));
  const bloqueios = [];
  let ok = 0;
  await Promise.all(urls.map(async (u) => {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 8000);
      const r = await fetch(u.trim(), { signal: ctrl.signal, headers: { "User-Agent": "AlpesCanela-Calendar/1.0" } });
      clearTimeout(t);
      if (!r.ok) return;
      const txt = await r.text();
      if (!txt.includes("BEGIN:VCALENDAR")) return;
      bloqueios.push(...parseICal(txt));
      ok++;
    } catch (e) { /* uma fonte fora do ar não derruba as outras */ }
  }));

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({ sincronizado: ok > 0, fontes: urls.length, bloqueios }),
  };
};
