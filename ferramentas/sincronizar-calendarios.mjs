/*
 * Sincronização de calendários do Alpes Canela (roda no GitHub Actions, sem dependências).
 *
 * 1. IMPORTA: baixa os iCals do Airbnb e do Booking de cada chalé. Os links ficam nos
 *    "Secrets" do repositório (o repositório é público e os links são privados):
 *      ICAL_FAMILY_AIRBNB, ICAL_FAMILY_BOOKING,
 *      ICAL_LOFT_WHITE_AIRBNB, ICAL_LOFT_WHITE_BOOKING,
 *      ICAL_LOFT_WOOD_AIRBNB, ICAL_LOFT_WOOD_BOOKING
 *    Junta com os bloqueios manuais (reservas diretas) de content/disponibilidade/<chale>.json.
 *
 * 2. GRAVA para o site: content/ocupacao/<chale>.json (só datas, nenhum dado de hóspede).
 *
 * 3. EXPORTA iCals para as plataformas, sem devolver a cada uma o que veio dela mesma:
 *      calendario/<chale>-para-airbnb.ics   = reservas diretas + Booking
 *      calendario/<chale>-para-booking.ics  = reservas diretas + Airbnb
 *      calendario/<chale>.ics               = tudo (para Google Agenda, celular etc.)
 *
 * Se uma plataforma estiver fora do ar, mantém as datas da última leitura boa dela:
 * uma falha temporária nunca libera datas.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";

const CHALES = ["family", "loft-white", "loft-wood"];
const NOMES = { family: "Chalé Family", "loft-white": "Loft White", "loft-wood": "Loft Wood" };
const ORIGENS = ["airbnb", "booking"];
const DOMINIO = "alpescanela.github.io";

const hoje = new Date();
const ontem = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth(), hoje.getUTCDate() - 1)).toISOString().slice(0, 10);

function envName(slug, origem) { return `ICAL_${slug.toUpperCase().replace(/-/g, "_")}_${origem.toUpperCase()}`; }

async function lerJSON(caminho, padrao) {
  try { return JSON.parse(await readFile(caminho, "utf8")); } catch { return padrao; }
}

function proximoDia(isoDia) {
  const [y, m, d] = isoDia.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

/* Lê um iCal e devolve [{inicio, fim}] com "fim" = dia da saída (a noite do fim fica livre). */
function lerICal(texto) {
  const linhas = texto.replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "").split(/\r?\n/);
  const out = [];
  let ev = null;
  for (const l of linhas) {
    if (l === "BEGIN:VEVENT") ev = {};
    else if (l === "END:VEVENT") {
      if (ev && ev.inicio && !ev.cancelado) out.push({ inicio: ev.inicio, fim: ev.fim && ev.fim > ev.inicio ? ev.fim : proximoDia(ev.inicio) });
      ev = null;
    } else if (ev) {
      const m = l.match(/^(DTSTART|DTEND)[^:]*:(\d{4})(\d{2})(\d{2})/);
      if (m) ev[m[1] === "DTSTART" ? "inicio" : "fim"] = `${m[2]}-${m[3]}-${m[4]}`;
      if (/^STATUS:CANCELLED/i.test(l)) ev.cancelado = true;
    }
  }
  return out;
}

async function baixar(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 20000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": "AlpesCanela-Calendario/1.0" } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const txt = await r.text();
    if (!txt.includes("BEGIN:VCALENDAR")) throw new Error("resposta não é um iCal");
    return txt;
  } finally { clearTimeout(t); }
}

/* junta períodos que se sobrepõem ou encostam, e descarta o que já passou */
function normalizar(lista) {
  const v = lista.filter((r) => r.inicio && r.fim && r.fim > ontem)
    .map((r) => ({ inicio: r.inicio, fim: r.fim }))
    .sort((a, b) => (a.inicio < b.inicio ? -1 : a.inicio > b.inicio ? 1 : 0));
  const out = [];
  for (const r of v) {
    const ult = out[out.length - 1];
    if (ult && r.inicio <= ult.fim) { if (r.fim > ult.fim) ult.fim = r.fim; }
    else out.push({ ...r });
  }
  return out;
}

// O GitHub Pages serve .ics sem charset: o texto vai só em ASCII para nenhuma plataforma mostrar acentos trocados.
function ascii(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/·/g, "-").replace(/[^\x20-\x7e]/g, ""); }
function escICS(s) { return ascii(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n"); }

function gerarICS(slug, nomeCal, periodos) {
  const L = [
    "BEGIN:VCALENDAR", "VERSION:2.0", `PRODID:-//Alpes Canela//${escICS(nomeCal)}//PT-BR`,
    "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${escICS(nomeCal)}`,
  ];
  for (const p of periodos) {
    const a = p.inicio.replace(/-/g, ""), b = p.fim.replace(/-/g, "");
    L.push("BEGIN:VEVENT", `UID:${slug}-${a}-${b}@${DOMINIO}`, `DTSTAMP:${a}T000000Z`,
      `DTSTART;VALUE=DATE:${a}`, `DTEND;VALUE=DATE:${b}`, "SUMMARY:Indisponivel (Alpes Canela)",
      "TRANSP:OPAQUE", "END:VEVENT");
  }
  L.push("END:VCALENDAR");
  return L.join("\r\n") + "\r\n";
}

async function gravarSeMudou(caminho, conteudo) {
  let antes = null;
  try { antes = await readFile(caminho, "utf8"); } catch {}
  if (antes === conteudo) return false;
  await writeFile(caminho, conteudo, "utf8");
  return true;
}

await mkdir("content/ocupacao", { recursive: true });
await mkdir("calendario", { recursive: true });

let erros = 0;
for (const slug of CHALES) {
  const manual = await lerJSON(`content/disponibilidade/${slug}.json`, {});
  const anterior = await lerJSON(`content/ocupacao/${slug}.json`, {});
  const porOrigem = { direto: normalizar(manual.bloqueios || []) };
  const fontes = {};

  for (const origem of ORIGENS) {
    const url = (process.env[envName(slug, origem)] || "").trim();
    if (!url) { porOrigem[origem] = []; fontes[origem] = "não configurado"; continue; }
    if (!/^https:\/\//i.test(url)) { porOrigem[origem] = []; fontes[origem] = "link inválido"; erros++; continue; }
    try {
      porOrigem[origem] = normalizar(lerICal(await baixar(url)));
      fontes[origem] = "ok";
    } catch (e) {
      // mantém o que já sabíamos dessa plataforma
      porOrigem[origem] = normalizar((anterior.bloqueios || []).filter((b) => b.origem === origem));
      fontes[origem] = "falhou (mantidas as datas da última leitura)";
      erros++;
      console.error(`::warning::${NOMES[slug]} · ${origem}: ${e.message}`);
    }
  }

  const bloqueios = [];
  for (const [origem, lista] of Object.entries(porOrigem)) for (const r of lista) bloqueios.push({ ...r, origem });
  bloqueios.sort((a, b) => (a.inicio < b.inicio ? -1 : a.inicio > b.inicio ? 1 : 0));

  const sincronizado = ORIGENS.some((o) => fontes[o] === "ok" || String(fontes[o]).startsWith("falhou"));
  const json = JSON.stringify({ chale: slug, sincronizado, fontes, bloqueios }, null, 2) + "\n";
  const mudou = [
    await gravarSeMudou(`content/ocupacao/${slug}.json`, json),
    await gravarSeMudou(`calendario/${slug}-para-airbnb.ics`,
      gerarICS(slug, `${NOMES[slug]} · para o Airbnb`, normalizar([...porOrigem.direto, ...porOrigem.booking]))),
    await gravarSeMudou(`calendario/${slug}-para-booking.ics`,
      gerarICS(slug, `${NOMES[slug]} · para o Booking`, normalizar([...porOrigem.direto, ...porOrigem.airbnb]))),
    await gravarSeMudou(`calendario/${slug}.ics`,
      gerarICS(slug, `${NOMES[slug]} · todas as reservas`, normalizar(bloqueios))),
  ].some(Boolean);

  console.log(`${NOMES[slug]}: ${bloqueios.length} período(s) · airbnb: ${fontes.airbnb} · booking: ${fontes.booking}${mudou ? " · ATUALIZADO" : ""}`);
}
if (erros) console.log(`${erros} fonte(s) com problema. Veja os avisos acima.`);
