// Páginas propias por categoría (para que Google las encuentre y se puedan compartir) y contador de visitas.
// Se arman con los productos, precios, categorías y teléfonos que el dueño edita en su panel: no hay que actualizarlas aparte.
const SITIO = "https://construmartmx.com";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const jsonLd = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const pesos = (n) => "$" + Number(n).toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const enlaceFoto = (f) => (!f ? "" : f.startsWith("/") ? f : "/" + f);

// Título corto con las palabras que la gente busca. Las categorías nuevas usan su propio nombre.
const TITULOS = {
  construccion: "Materiales de construcción", metal: "Varilla, armex y acero para construcción", mallas: "Mallas",
  pintura: "Artículos para pintar", ferreteria: "Candados, tornillos y ferretería",
};
const SUC = [
  { id: "matriz", nombre: "Sucursal Río Suchiate", dir: "C. Río Suchiate 616", mapa: "https://maps.app.goo.gl/C6bEEeWEdpSp8P7YA", tel: "311-218-6196",
    horario: "Lunes a viernes 8 a 6 · Sábado 8 a 2 · Domingo 9 a 2", h: [["Mo,Tu,We,Th,Fr", "08:00", "18:00"], ["Sa", "08:00", "14:00"], ["Su", "09:00", "14:00"]] },
  { id: "armadillo", nombre: "Sucursal Armadillo", dir: "Palomas 636, El Armadillo", mapa: "https://maps.app.goo.gl/aLhwRyB14BB4szT68", tel: "311-170-9152",
    horario: "Lunes a viernes 8 a 6 · Sábado 8 a 2", h: [["Mo,Tu,We,Th,Fr", "08:00", "18:00"], ["Sa", "08:00", "14:00"]] },
];
const DIAS = { Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday" };
const digitos = (t) => String(t || "").replace(/\D/g, "").slice(-10);
const telDe = (s, contacto) => { const x = contacto && contacto.suc && contacto.suc[s.id]; return (x && x.tel && x.tel[0]) || s.tel; };
// Mismo WhatsApp que usa la cotización de la página
const waDe = (c) => digitos(!c ? "311-270-6318" : c.modo === "unico" ? c.unico : (c.cotiz && c.cotiz.matriz) || "311-107-6297");

export const visibles = (productos, slug) => productos.filter((p) => p.cat === slug && !p.hidden);
export const rutaCategoria = (slug) => "/categoria/" + slug;

function precioDe(p, precios) {
  const xs = (p.variants && p.variants.length ? p.variants : [p.spec || "", ""]).map((v) => precios[p.id + "|" + v]).filter((x) => x > 0);
  if (!xs.length) return "";
  const m = Math.min(...xs);
  return (new Set(xs).size > 1 ? "Desde " : "") + pesos(m);
}
function tarjeta(p, precios, wa) {
  const foto = enlaceFoto(p.photo || (p.photos || []).find(Boolean));
  const medidas = p.variants && p.variants.length ? p.variants.join(" · ") : p.spec || "";
  const marca = p.brand && p.brand !== "Material" ? p.brand : "";
  const precio = precioDe(p, precios);
  const desc = String(p.desc || "").split(/\n+/).map((x) => x.replace(/^[•\-*]\s*/, "").trim()).filter(Boolean).join(". ").replace(/\.\. /g, ". ");
  const msg = `Hola, quiero cotizar: ${p.name}${medidas && !(p.variants && p.variants.length) ? " " + medidas : ""}. Cantidad: `;
  return `<li class="p">${foto ? `<img src="${esc(foto)}" alt="${esc(p.name)}" loading="lazy" width="300" height="246">` : `<div class="sf" aria-hidden="true">${esc(marca || "Construmart")}</div>`}
<div class="t">${marca ? `<small>${esc(marca)}</small>` : ""}<h3>${esc(p.name)}</h3>${medidas ? `<p class="m">${esc(medidas)}</p>` : ""}${desc ? `<p class="d">${esc(desc)}</p>` : ""}
<p class="pr">${precio ? esc(precio) : "Pregunta el precio"}</p><a class="wa" href="https://wa.me/52${wa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Cotizar por WhatsApp</a></div></li>`;
}

export function paginaCategoria({ cat, cats, productos, precios, contacto }) {
  const lista = visibles(productos, cat.slug);
  const titulo = TITULOS[cat.slug] || cat.name;
  const url = SITIO + rutaCategoria(cat.slug);
  const wa = waDe(contacto);
  const descripcion = `${titulo} en Tepic, Nayarit. ${cat.blurb || ""} Cotiza gratis por WhatsApp, recoge en tienda o pide envío a domicilio. Facturamos.`.replace(/\s+/g, " ");
  const grupos = new Map();
  for (const p of lista) { const k = p.sub || ""; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(p); }
  const orden = [...grupos.entries()].sort((a, b) => (a[0] === "") - (b[0] === ""));
  const cuerpo = orden.map(([sub, ps]) => `<section><h2>${esc(sub || (orden.length > 1 ? "Más productos" : "Productos"))}</h2><ul class="g">${ps.map((p) => tarjeta(p, precios, wa)).join("")}</ul></section>`).join("");
  const general = `https://wa.me/52${wa}?text=${encodeURIComponent(`Hola, vi su página de ${cat.name} y quiero cotizar: `)}`;
  const datos = { "@context": "https://schema.org", "@graph": [
    ...SUC.map((s) => ({ "@type": "HardwareStore", "@id": `${SITIO}/#${s.id}`, name: `Construmart ${s.nombre}`, url: SITIO + "/", image: SITIO + "/marca/compartir.jpg", telephone: "+52" + digitos(telDe(s, contacto)), hasMap: s.mapa,
      address: { "@type": "PostalAddress", streetAddress: s.dir, addressLocality: "Tepic", addressRegion: "Nayarit", addressCountry: "MX" },
      openingHoursSpecification: s.h.map(([d, a, c]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: d.split(",").map((x) => DIAS[x]), opens: a, closes: c })) })),
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Construmart", item: SITIO + "/" }, { "@type": "ListItem", position: 2, name: cat.name, item: url }] },
  ] };
  return `<!doctype html>
<html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)} en Tepic | Construmart</title>
<meta name="description" content="${esc(descripcion)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:site_name" content="Construmart">
<meta property="og:url" content="${esc(url)}"><meta property="og:title" content="${esc(titulo)} en Tepic"><meta property="og:description" content="${esc(descripcion)}">
<meta property="og:image" content="${SITIO}/marca/compartir.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FF6A00"><link rel="icon" href="/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800;900&display=swap">
<script type="application/ld+json">${jsonLd(datos)}</script>
<style>
*{box-sizing:border-box}body{margin:0;font:15px/1.45 Montserrat,"Segoe UI",Arial,sans-serif;color:#343639;background:#FBF6EE}
a{color:inherit}.w{max-width:1180px;margin:0 auto;padding:0 16px}header{background:#fff;border-bottom:1px solid #eadfcf}
header .w{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-block:10px}header img{height:54px;width:auto;display:block}
.b{display:inline-block;background:#C94F00;color:#fff;font-weight:800;text-decoration:none;border-radius:8px;padding:12px 18px}.b.s{background:#fff;color:#343639;border:2px solid #343639;padding:10px 16px}
.mig{font-size:13px;margin:14px 0 0}.top h1{font-size:clamp(25px,5vw,38px);font-weight:900;line-height:1.1;margin:8px 0;text-wrap:balance}.top p{margin:0 0 14px;max-width:65ch}
.ac{display:flex;gap:10px;flex-wrap:wrap}h2{font-size:21px;font-weight:800;margin:28px 0 12px}
.g{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:12px}
.p{background:#fff;border:1px solid #eadfcf;border-radius:10px;overflow:hidden;display:flex;flex-direction:column}.p img,.sf{width:100%;height:auto;aspect-ratio:1/.82;object-fit:contain;background:#fff;padding:8px}
.sf{display:grid;place-items:center;background:#F5EBDD;font-weight:800;color:#6d6862}.t{padding:10px 12px 12px;display:flex;flex-direction:column;gap:4px;flex:1}.t small{font-weight:700;color:#6d6862}
.t h3{font-size:15px;font-weight:700;line-height:1.3;margin:0;overflow-wrap:anywhere}.t p{margin:0}.m,.d{font-size:13px;color:#6d6862}.d{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.pr{font-weight:800;margin-top:auto!important;padding-top:6px}.wa{display:block;text-align:center;background:#17703a;color:#fff;font-weight:700;font-size:13.5px;text-decoration:none;border-radius:8px;padding:10px 6px}
.o{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0}.o a{display:block;background:#fff;border:1.5px solid #343639;border-radius:8px;padding:9px 13px;font-weight:700;font-size:13.5px;text-decoration:none}
footer{background:#343639;color:#F5EBDD;margin-top:36px;padding:24px 0}footer .w{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px}footer p{margin:3px 0}
a:focus-visible{outline:3px solid #343639;outline-offset:2px}footer a:focus-visible{outline-color:#fff}
@media(max-width:520px){header img{height:42px}header .b{padding:10px 12px;font-size:13.5px}.g{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.t{padding:8px}.t h3{font-size:13.5px}.d{display:none}.wa{font-size:12.5px}}
</style></head><body>
<header><div class="w"><a href="/"><img src="/marca/logo-construmart.png" alt="Construmart, ferretería en Tepic" width="240" height="81"></a><a class="b" href="${esc(general)}" target="_blank" rel="noopener">Escríbenos</a></div></header>
<main class="w"><p class="mig"><a href="/">Inicio</a> / ${esc(cat.name)}</p>
<div class="top"><h1>${esc(titulo)} en Tepic</h1><p>${esc(cat.blurb || "")} Cotiza gratis y sin compromiso. Recoge en tienda o pide envío a domicilio. Facturamos.</p>
<div class="ac"><a class="b" href="${esc(general)}" target="_blank" rel="noopener">Cotizar por WhatsApp</a><a class="b s" href="/#${esc(cat.slug)}">Armar una lista de varios productos</a></div></div>
${cuerpo}
<h2>Otras categorías</h2><ul class="o">${cats.filter((c) => c.slug !== cat.slug && visibles(productos, c.slug).length).map((c) => `<li><a href="${esc(rutaCategoria(c.slug))}">${esc(c.name)}</a></li>`).join("")}</ul></main>
<footer><div class="w">${SUC.map((s) => { const t = telDe(s, contacto); return `<div><b>${esc(s.nombre)}</b><p><a href="${s.mapa}">${esc(s.dir)}, Tepic, Nayarit</a></p><p>Tel. <a href="tel:+52${digitos(t)}">${esc(t)}</a></p><p>${esc(s.horario)}</p></div>`; }).join("")}<div><p>Precios sujetos a cambio sin previo aviso y a existencia.</p></div></div></footer>
<script src="/visitas.js" defer></script></body></html>`;
}

export function mapaSitio(cats, productos) {
  const urls = [SITIO + "/", ...cats.filter((c) => visibles(productos, c.slug).length).map((c) => SITIO + rutaCategoria(c.slug))];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join("\n")}\n</urlset>\n`;
}

// ===== Contador de visitas: solo números por día, sin guardar nada de la persona =====
export const diaTepic = (t = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mazatlan", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t));
export function eventoValido(b, slugs) {
  if (!b || typeof b !== "object") return null;
  const p = b.p === "/" ? "/" : typeof b.p === "string" && slugs.some((s) => rutaCategoria(s) === b.p) ? b.p : null;
  if (!p || !["visita", "whatsapp"].includes(b.t)) return null;
  return { t: b.t, p, nueva: b.t === "visita" && b.n === 1 };
}
export function sumarEvento(dia, e) {
  const d = dia || { visitas: 0, personas: 0, whatsapp: 0, paginas: {} };
  if (e.t === "visita") { d.visitas++; if (e.nueva) d.personas++; d.paginas[e.p] = (d.paginas[e.p] || 0) + 1; } else d.whatsapp++;
  return d;
}
