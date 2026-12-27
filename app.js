'use strict';
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const inClaude = !!window.claude;

/* ---------- Testi e contatti iniziali: si cambiano dal pannello ---------- */
const TESTI = {
  heroTitolo: ['Titolo di apertura', 'Il Natale di ceramica nasce a Deruta'],
  heroTesto: ['Testo di apertura', 'Palline, campane e trottole con rilievi bizantini e oro. Afferrane una e falla dondolare.'],
  heroBottone: ['Bottone di apertura', 'Scegli le tue palline'],
  colTitolo: ['Titolo collezione', 'Trova la forma, poi il colore'],
  colTesto: ['Testo collezione', 'Tocca un pezzo per vederlo da vicino. Aggiungi quelli che ti piacciono: codici e quantità li scriviamo noi nella richiesta.'],
  luceTitolo: ['Titolo traforate', 'Traforate, per far passare la luce'],
  luceTesto: ['Testo traforate', 'Spente mostrano l’incisione, accese diventano piccole lanterne. Prova l’interruttore.'],
  storiaTitolo: ['Titolo storia', 'La storia dell’azienda'],
  storiaTesto: ['La storia (una riga vuota separa i paragrafi)', 'EG Ceramics è a Deruta, in Umbria, il paese della ceramica.\n\nQui nascono le palline, le campane, i fusi e le trottole che vedi in queste pagine, con i loro disegni bizantini in rilievo e i dettagli oro.\n\nUna parte della collezione racconta Assisi: la Basilica di San Francesco e la Porziuncola, riprodotte su palle, fusi, ovali e cornici.'],
  ricTitolo: ['Titolo richiesta', 'La tua richiesta'],
  ricTesto: ['Testo richiesta', 'Non è un acquisto: ci mandi l’elenco e ti rispondiamo noi con il totale.'],
  avviso: ['Avviso su prezzi e acquisti', 'Per prezzi e acquisti chiamaci o scrivici un’email con le palline che desideri: ti rispondiamo con il totale.'],
  contTitolo: ['Titolo contatti', 'Parliamone'],
  contTesto: ['Testo contatti', 'Per prezzi, ordini e confezioni siamo a disposizione.']
};
const CONTATTI = {
  tel1: ['Telefono', '393 924 2046'], tel2: ['Secondo telefono', '338 545 6899'],
  whatsapp: ['Numero WhatsApp (vuoto = bottone nascosto)', ''], email: ['Email', 'egceramics66@gmail.com'],
  indirizzo: ['Indirizzo', 'Via M. Grecchi, 10\n06053 Deruta (PG)'], orari: ['Orari', ''],
  instagram: ['Link Instagram', ''], facebook: ['Link Facebook', ''],
  ragione: ['Ragione sociale', 'EG Ceramics di Piccardi Wilma'], piva: ['Partita IVA', ''],
  sito: ['Indirizzo del sito, per il QR code', '']
};
let S = {versione: 'natale', testi: {}, contatti: {}, nomi: {}, nascosti: [], foto: {}};
const T = k => S.testi[k] ?? TESTI[k][1], C = k => (S.contatti[k] ?? CONTATTI[k][1]).trim();
const telHref = n => { const d = n.replace(/[^\d+]/g, ''); return 'tel:' + (/^(\+|00)/.test(d) ? d : '+39' + d); };
const memoria = { leggi(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, scrivi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

/* ---------- Colori dei riquadri ---------- */
const COL = {blu:['Blu','#21469f','#f8d584','#8a5a00'], rosso:['Rosso','#cb2430','#a6d9e6','#0f5570'], bianco:['Bianco','#fbf7ec','#2a4fa8','#fff'],
  celeste:['Celeste','#45a9dc','#1c3a80','#fff'], oro:['Oro','#d9a226','#b92833','#fff'], ororosso:['Oro e rosso','linear-gradient(120deg,#d9a226 50%,#cb2430 50%)','#135d73','#fff'],
  verde:['Verde','#1f9c83','#f6c5b3','#8d3a22'], '':['','#ddd','#dfe5f0','#44506f']};
const sfondo = p => `--fondo:${COL[p.col][2]};--segno:${COL[p.col][3]}`;
const nomeDi = p => S.nomi[p.id] || p.nome;
const senza = p => SENZA_CODICE.includes(p.id);
const codice = p => senza(p) ? 'senza codice a listino' : p.cod;
const daId = Object.fromEntries(PRODOTTI.map(p => [p.id, p]));
const visibili = () => PRODOTTI.filter(p => !S.nascosti.includes(p.id));

const SAGOME = {
  palla: '<circle cx="50" cy="57" r="33"/><path d="M43 25v-9h14v9M50 16V8M22 40h56M22 74h56M50 57Q32 38 26 57Q32 76 50 57Q68 76 74 57Q68 38 50 57"/>',
  campana: '<path d="M36 28h28q0 32 22 46q-36 14-72 0q22-14 22-46M44 28V17h12v11M50 17V9"/>',
  fuso: '<path d="M50 92Q24 58 30 38Q36 22 50 22Q64 22 70 38Q76 58 50 92M44 22V13h12v9M29 45h42M33 62h34"/>',
  ovale: '<ellipse cx="50" cy="50" rx="30" ry="40"/><ellipse cx="50" cy="50" rx="23" ry="32"/>',
  cornice: '<rect x="16" y="16" width="68" height="68" rx="4"/><rect x="30" y="30" width="40" height="40"/>',
  ciondolo: '<path d="M20 6Q24 44 50 46Q76 44 80 6"/><path d="M50 46v8"/><path d="M50 54Q30 72 38 84Q50 96 62 84Q70 72 50 54"/>',
  orecchini: '<path d="M30 40V18q0-8 6-6M70 40V18q0-8 6-6"/><path d="M30 40Q16 62 22 72Q30 80 38 72Q44 62 30 40M70 40Q56 62 62 72Q70 80 78 72Q84 62 70 40"/>'
};
const sagoma = p => `<svg viewBox="0 0 100 100" fill="none" stroke="${COL[p.col][3]}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${SAGOME[p.forma]}</svg>`;
const srcDi = id => S.foto[id] || (FOTO[id] ? `img/${id}.${FOTO[id][2] < 0 ? 'jpg' : 'webp'}` : null);
const intera = id => S.foto[id] || FOTO[id]?.[2] < 0;
function figura(p, id = p.id, pigra = true) {
  const s = srcDi(id);
  return s ? `<img src="${esc(s)}" alt="${esc(nomeDi(p) + ' ' + p.colore)}"${intera(id) ? ' class="intera"' : ''}${pigra ? ' loading="lazy"' : ''} draggable="false">` : sagoma(p);
}

/* ---------- Richiesta ---------- */
let R = memoria.leggi('eg-richiesta', {});
for (const id in R) if (!daId[id] || !(R[id] > 0)) delete R[id];
const scelti = () => Object.keys(R).map(id => daId[id]).filter(p => p && !S.nascosti.includes(p.id));
const pezzi = () => scelti().reduce((n, p) => n + R[p.id], 0);
const nPezzi = n => n + (n === 1 ? ' pezzo' : ' pezzi');
function qtaHtml(p) {
  const n = R[p.id], nome = esc(`${nomeDi(p)} ${p.colore} ${codice(p)}`);
  return n ? `<div class="qta c" data-q="${p.id}"><button type="button" data-d="-1" aria-label="Togli uno: ${nome}">−</button><input type="number" inputmode="numeric" min="0" max="999" value="${n}" aria-label="Quantità: ${nome}"><button type="button" data-d="1" aria-label="Aggiungi uno: ${nome}">+</button></div>`
    : `<div class="qta" data-q="${p.id}"><button type="button" class="agg" data-d="1" aria-label="Aggiungi ${nome}">Aggiungi</button></div>`;
}
function imposta(id, n) {
  const prima = pezzi();
  n = Math.max(0, Math.min(999, Math.round(n) || 0));
  if (n) R[id] = n; else delete R[id];
  memoria.scrivi('eg-richiesta', R);
  const attivo = document.activeElement, d = attivo?.dataset?.d, dove = attivo?.closest?.('[data-q]')?.parentElement;
  $$(`[data-q="${id}"]`).forEach(e => { if (!e.closest('#righe')) e.outerHTML = qtaHtml(daId[id]); });
  disegnaRichiesta();
  if (d && dove?.isConnected) (dove.querySelector(`[data-q="${id}"] [data-d="${d}"]`) || dove.querySelector('.agg'))?.focus({preventScroll: true});
  if (!prima && pezzi() && !sessione('visto')) { sessione('visto', 1); avvisa(); }
}
function sessione(k, v) { try { return v ? sessionStorage.setItem('eg-' + k, v) : sessionStorage.getItem('eg-' + k); } catch { return null; } }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-d]'); if (!b) return;
  const id = b.closest('[data-q]').dataset.q; imposta(id, (R[id] || 0) + +b.dataset.d);
});
document.addEventListener('change', e => { const q = e.target.closest('[data-q]'); if (q) imposta(q.dataset.q, +e.target.value); });

const campi = ['c-nome', 'c-tel', 'c-mail', 'c-note', 'c-conf'], dati = memoria.leggi('eg-dati', {});
campi.forEach(i => { const e = $('#' + i), sp = e.type === 'checkbox'; if (dati[i] != null) sp ? e.checked = dati[i] : e.value = dati[i]; e.addEventListener('input', () => { dati[i] = sp ? e.checked : e.value; memoria.scrivi('eg-dati', dati); collega(); }); });
const val = i => { const e = $('#' + i); return e.type === 'checkbox' ? e.checked : e.value.trim(); };

function disegnaRichiesta() {
  const l = scelti(), n = pezzi();
  $('#vuota').hidden = !!l.length; $('#totale').hidden = !l.length;
  $('#righe').innerHTML = l.map(p => `<li><button type="button" class="mini" style="${sfondo(p)}" data-apri="${p.id}" aria-label="Vedi ${esc(nomeDi(p))}">${figura(p)}</button><div><b>${esc(nomeDi(p))}</b><span>${esc([p.colore, p.mis, codice(p)].filter(Boolean).join(', '))}</span></div>${qtaHtml(p)}</li>`).join('');
  $('#totale').innerHTML = `<span>${nPezzi(n)}, ${l.length} ${l.length === 1 ? 'modello' : 'modelli'}</span><button type="button" id="svuota">Svuota</button>`;
  const c = $('#conta'); if (c.textContent !== String(n)) { c.textContent = n; const v = c.parentElement; v.classList.remove('salto'); v.offsetWidth; v.classList.add('salto'); }
  $('.azioni').classList.toggle('spente', !n);
  $('#barra span').textContent = nPezzi(n) + (n === 1 ? ' scelto' : ' scelti'); mostraBarra(); collega();
}
$('#totale').addEventListener('click', e => {
  if (e.target.id !== 'svuota') return;
  const vecchia = R; R = {}; memoria.scrivi('eg-richiesta', R); disegnaGriglia(); disegnaRichiesta();
  $('#stato').innerHTML = 'Richiesta svuotata. <button type="button" class="btn">Annulla</button>';
  $('#stato button').onclick = () => { R = vecchia; memoria.scrivi('eg-richiesta', R); disegnaGriglia(); disegnaRichiesta(); $('#stato').textContent = ''; };
});
let inRichiesta = false, visibile = true;
const mostraBarra = () => $('#barra').hidden = !pezzi() || inRichiesta || visibile;
new IntersectionObserver(v => { inRichiesta = v[0].isIntersecting; mostraBarra(); }).observe($('#richiesta'));

function testo() {
  const r = ['Buongiorno, vorrei sapere il totale per questi pezzi:', ''];
  scelti().forEach(p => r.push(`${R[p.id]} x ${codice(p)} - ${nomeDi(p)}, ${[p.colore, p.mis].filter(Boolean).join(', ')}`));
  r.push('', `Totale: ${nPezzi(pezzi())}`);
  if (val('c-conf')) r.push('Vorrei informazioni anche sulla confezione.');
  if (val('c-note')) r.push('', 'Note: ' + val('c-note'));
  const chi = [val('c-nome'), val('c-tel') && 'Tel. ' + val('c-tel'), val('c-mail')].filter(Boolean);
  if (chi.length) r.push('', ...chi);
  return r.join('\n');
}
const oggetto = () => 'Richiesta palline EG Ceramics' + (val('c-nome') ? ' - ' + val('c-nome') : '');
function collega() {
  const pieno = pezzi() > 0, t = testo();
  $('#a-mail').href = pieno ? `mailto:${encodeURIComponent(C('email')).replace('%40', '@')}?subject=${encodeURIComponent(oggetto())}&body=${encodeURIComponent(t.replace(/\n/g, '\r\n'))}` : '#collezione';
  let w = C('whatsapp').replace(/\D/g, '').replace(/^00/, ''); if (w.length === 10) w = '39' + w;
  $('#a-wa').hidden = !w; $('#a-wa').href = pieno ? `https://wa.me/${w}?text=${encodeURIComponent(t)}` : '#collezione';
}
const stato = t => $('#stato').textContent = t;
$('.azioni').addEventListener('click', e => { if (!pezzi() && e.target.closest('.btn')) { e.preventDefault(); e.stopPropagation(); stato('Scegli prima almeno un pezzo dalla collezione.'); } }, true);
$('#modulo').addEventListener('submit', e => e.preventDefault());
$('#a-mail').addEventListener('click', () => { stato(`Se la posta non si apre, copia il testo e scrivi a ${C('email')}.`); });
$('#a-copia').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(testo()); stato('Testo copiato: incollalo dove vuoi.'); avvisa(); } catch { stato('Il browser non permette la copia: usa il PDF.'); }
});
$('#a-pdf').addEventListener('click', async e => {
  e.target.disabled = true; stato('Preparo il PDF…');
  try { const ok = await salva(nomePdf(), await pdf()); stato(ok ? 'PDF pronto: allegalo alla tua email.' : 'PDF non scaricato: puoi copiare il testo.'); if (ok) avvisa(); } catch (x) { console.error(x); stato('Il PDF non si è creato. Usa l’email o copia il testo.'); }
  e.target.disabled = false;
});
$('#a-cond').addEventListener('click', async e => {
  if (!navigator.share) { try { await navigator.clipboard.writeText(testo()); stato('Qui la condivisione non è disponibile: ho copiato il testo, incollalo dove vuoi.'); } catch { stato('Qui la condivisione non è disponibile: usa email o PDF.'); } return; }
  e.target.disabled = true;
  try {
    const f = new File([pdfPronto || await pdf()], nomePdf(), {type: 'application/pdf'});
    await navigator.share(navigator.canShare?.({files: [f]}) ? {files: [f], title: oggetto(), text: testo()} : {title: oggetto(), text: testo()});
    stato('Richiesta condivisa.');
  } catch (x) { if (x.name !== 'AbortError') stato('Condivisione non riuscita: usa email o PDF.'); }
  e.target.disabled = false;
});
// Safari vuole la condivisione subito dopo il tocco: il PDF si prepara appena il dito si appoggia
let pdfPronto = null;
$('#a-cond').addEventListener('pointerdown', () => { pdfPronto = null; if (navigator.share && pezzi()) pdf().then(b => pdfPronto = b).catch(() => {}); });

const oggi = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return [z(d.getDate()), z(d.getMonth() + 1), d.getFullYear()]; };
const nomePdf = () => `Richiesta-EG-Ceramics-${oggi().reverse().join('-')}.pdf`;
async function salva(nome, blob) {
  if (inClaude) { const d = await window.claude.use('downloads'); if (!d) return false; try { await d.save({filename: nome, data: blob}); return true; } catch { return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return true;
}
async function miniatura(src, lato, fondo = '#fff') {
  const i = new Image(); i.src = src; await i.decode();
  const c = document.createElement('canvas'); c.width = c.height = lato; const x = c.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, lato, lato);
  const k = Math.min(lato / i.width, lato / i.height); x.drawImage(i, (lato - i.width * k) / 2, (lato - i.height * k) / 2, i.width * k, i.height * k);
  return c.toDataURL('image/jpeg', .85);
}
const latino = t => String(t).replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/[^\n\x20-\xff]/g, '');
async function pdf() {
  const D = new window.jspdf.jsPDF({unit: 'mm', format: 'a4'}), sx = 18, dx = 192;
  const t = (s, x, y, o) => D.text(latino(s), x, y, o), fonte = (n, b, c = 20) => { D.setFont('helvetica', b ? 'bold' : 'normal'); D.setFontSize(n); D.setTextColor(c); };
  D.addImage(await miniatura('img/logo.webp', 360), 'JPEG', sx, 12, 30, 30);
  fonte(20, 1); t('Richiesta di preventivo', 56, 24); fonte(11, 0, 90); t('EG Ceramics, ' + oggi().join('/'), 56, 32);
  let y = 54; const chi = [['Nome', val('c-nome')], ['Telefono', val('c-tel')], ['Email', val('c-mail')]].filter(r => r[1]);
  chi.forEach(([a, b]) => { fonte(11, 0, 90); t(a, sx, y); fonte(11, 1); t(D.splitTextToSize(latino(b), 130)[0], sx + 26, y); y += 7; });
  const testata = () => { fonte(10, 0, 90); t('Codice', sx + 24, y); t('Articolo', sx + 62, y); t('Quantità', dx, y, {align: 'right'}); D.setDrawColor(20); D.line(sx, y + 2.5, dx, y + 2.5); y += 6; };
  if (chi.length) y += 5; testata();
  for (const p of scelti()) {
    if (y > 256) { D.addPage(); y = 20; testata(); }
    const s = srcDi(p.id); if (s) try { D.addImage(await miniatura(s, 200), 'JPEG', sx, y, 18, 18); } catch {}
    fonte(senza(p) ? 9 : 13, 1); t(senza(p) ? 'Senza codice' : p.cod, sx + 24, y + 11);
    fonte(11, 0); t(D.splitTextToSize(latino(nomeDi(p)), 82)[0], sx + 62, y + 8); fonte(10, 0, 90); t([p.colore, p.mis].filter(Boolean).join(', ').replace(/×/g, 'x'), sx + 62, y + 14);
    fonte(15, 1); t(R[p.id], dx, y + 11, {align: 'right'}); D.setDrawColor(215); D.line(sx, y + 20, dx, y + 20); y += 22;
  }
  const coda = []; if (val('c-conf')) coda.push('Richiede informazioni sulla confezione.'); if (val('c-note')) coda.push('Note: ' + val('c-note'));
  fonte(11, 0); const righe = D.splitTextToSize(latino(coda.join('\n')), 174), avv = D.splitTextToSize(latino(T('avviso')), 174);
  if (y + 24 + avv.length * 5 > 285) { D.addPage(); y = 20; }
  fonte(13, 1); t('Totale pezzi', sx, y + 8); t(pezzi(), dx, y + 8, {align: 'right'}); y += 18; fonte(11, 0);
  if (coda.length) { for (const r of righe) { if (y > 280) { D.addPage(); y = 20; } D.text(r, sx, y); y += 5.5; } y += 4; }
  if (y + avv.length * 5 + 8 > 287) { D.addPage(); y = 20; }
  fonte(10, 0, 90); D.text(avv, sx, y); y += avv.length * 5 + 1; t([C('tel1'), C('tel2'), C('email')].filter(Boolean).join('   '), sx, y);
  return D.output('blob');
}

/* ---------- Notifica prezzi ---------- */
let timer;
function avvisa() { const n = $('#notifica'); n.inert = false; n.classList.add('vis'); clearTimeout(timer); timer = setTimeout(chiudiAvviso, 11000); }
function chiudiAvviso() { $('#notifica').classList.remove('vis'); $('#notifica').inert = true; }
$('#n-x').onclick = chiudiAvviso;

/* ---------- Collezione ---------- */
let fam = '', col = '', cerca = '', quante = 12;
function ordinati() {
  // foto prima; in "Tutto" le forme si alternano
  const conFoto = p => srcDi(p.id) ? 0 : 1, l = visibili();
  if (fam) return l.filter(p => p.fam === fam).sort((a, b) => conFoto(a) - conFoto(b));
  const giro = {}, posto = new Map(l.map(p => [p, giro[p.fam] = (giro[p.fam] ?? -1) + 1]));
  return l.sort((a, b) => conFoto(a) - conFoto(b) || posto.get(a) - posto.get(b));
}
const pulito = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
let elenco = [];
function disegnaGriglia() {
  const q = pulito(cerca);
  elenco = ordinati().filter(p => (!col || p.col === col || (col === 'oro' && p.col === 'ororosso')) && (!q || pulito(p.cod + nomeDi(p) + p.colore).includes(q)));
  $('#griglia').innerHTML = elenco.slice(0, quante).map((p, i) => `<article class="pz" style="animation-delay:${i % 12 * 45}ms"><button type="button" class="quadro" style="${sfondo(p)}" data-apri="${p.id}" aria-label="Apri ${esc(nomeDi(p) + ' ' + p.colore)}">${figura(p)}${srcDi(p.id) ? '' : '<small>Foto in arrivo</small>'}</button><div><h3>${esc(nomeDi(p))}</h3><p>${esc([p.colore, senza(p) ? '' : p.cod].filter(Boolean).join(', '))}</p></div>${qtaHtml(p)}</article>`).join('');
  $('#esito').textContent = elenco.length ? `${elenco.length} ${elenco.length === 1 ? 'modello' : 'modelli'}` : 'Nessun pezzo con questi filtri: prova un altro colore o un’altra forma.';
  $('#altre').hidden = elenco.length <= quante; $('#altre').textContent = `Mostra altri ${Math.min(12, elenco.length - quante)}`;
}
function disegnaFiltri() {
  const v = visibili();
  $('#forme').innerHTML = [['', 'Tutto', 'PA-RO'], ...FAMIGLIE.filter(f => v.some(p => p.fam === f[0]))].map(([k, n, i]) => `<button type="button" data-f="${k}" aria-pressed="${k === fam}"><img src="${esc(srcDi(i))}" alt=""${intera(i) ? ' class="intera"' : ''}>${esc(n)}</button>`).join('');
  $('#colori').innerHTML = ['blu', 'rosso', 'bianco', 'celeste', 'oro', 'verde'].map(k => `<button type="button" data-k="${k}" aria-pressed="${k === col}"><i style="--k:${COL[k][1]}"></i>${COL[k][0]}</button>`).join('');
}
$('#forme').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fam = b.dataset.f; quante = 12; $$('#forme button').forEach(x => x.ariaPressed = x === b); b.scrollIntoView({inline: 'center', block: 'nearest', behavior: calmo ? 'auto' : 'smooth'}); disegnaGriglia(); });
$('#colori').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; col = col === b.dataset.k ? '' : b.dataset.k; quante = 12; $$('#colori button').forEach(x => x.ariaPressed = x.dataset.k === col); disegnaGriglia(); });
$('#cerca').addEventListener('input', e => { cerca = e.target.value; quante = 12; disegnaGriglia(); });
$('#altre').addEventListener('click', () => { const da = quante; quante += 12; disegnaGriglia(); $$('#griglia .pz').forEach((x, i) => { if (i < da) x.style.animation = 'none'; }); $$('#griglia .quadro')[da]?.focus({preventScroll: true}); });

/* ---------- Scheda ---------- */
let aperto = null, retro = false;
function scheda(id) {
  const p = aperto = daId[id]; retro = false;
  $('.palco').style.cssText = sfondo(p); $('#s-foto').innerHTML = figura(p, p.id, false);
  $('#s-nome').textContent = nomeDi(p);
  $('#s-dati').innerHTML = [['Codice', codice(p)], ['Colore', p.colore], ['Misura', p.mis]].filter(r => r[1]).map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('');
  $('#s-qta').innerHTML = qtaHtml(p);
  const r = RETRO[id]; $('#s-retro').hidden = !r; if (r) $('#s-retro').textContent = r[1] === 'Accesa' ? 'Accendi' : 'Guarda il retro';
  if (!$('#scheda').open) $('#scheda').showModal();
}
$('#s-retro').onclick = () => { retro = !retro; const r = RETRO[aperto.id], luce = r[1] === 'Accesa'; $('#s-foto').innerHTML = figura(aperto, retro ? r[0] : aperto.id, false); if (luce) $('.palco').style.setProperty('--fondo', retro ? '#2a0f06' : COL[aperto.col][2]); $('#s-retro').textContent = retro ? (luce ? 'Spegni' : 'Guarda il davanti') : (luce ? 'Accendi' : 'Guarda il retro'); };
const passo = d => { const l = elenco.some(p => p.id === aperto.id) ? elenco : visibili(), i = l.findIndex(p => p.id === aperto.id); scheda(l[(i + d + l.length) % l.length].id); };
$('#s-prec').onclick = () => passo(-1); $('#s-succ').onclick = () => passo(1);
$('#scheda').addEventListener('keydown', e => { if (e.target.matches('input')) return; if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1); });
document.addEventListener('click', e => { const b = e.target.closest('[data-apri]'); if (b) scheda(b.dataset.apri); });
$$('dialog').forEach(d => { d.querySelector('.chiudi').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });

/* ---------- Luce ---------- */
$('#interruttore').onclick = e => { const on = $('#luce').classList.toggle('accesa'); $('#interruttore').ariaChecked = on; $('#interruttore span').textContent = on ? 'Luce accesa' : 'Luce spenta'; };

/* ---------- Palline appese: pendoli da trascinare ---------- */
// id, posizione %, corda (% altezza), larghezza; m = anche su telefono [posizione, corda]
const APPESE = [['CAMP-B',9,17,150,[14,16]],['FU-R',23,20,104,[36,30]],['PA-OROPR',38,14,176,[60,13]],['TRO-BLU',52,34,142,[50,41]],['PA-C',66,18,152],['CIP-OROP',79,38,168,[84,34]],['CAP-BL',91,15,150,[89,12]],['FU-C',92,47,92]];
let pend = [], presa = null, ultimo = 0, px = 0, scorri = scrollY;
function appendi() {
  const w = innerWidth, tel = w < 760, h = $('#inizio').clientHeight, k = tel ? Math.min(.72, w / 560) : Math.min(1.25, Math.max(.75, w / 1280)) * Math.min(1, h / 700);
  const l = APPESE.filter(a => !tel || a[4]);
  $('#appese').innerHTML = l.map(([id, x, f, gr, m]) => { const c = FOTO[id][2], W = gr * k; [x, f] = tel ? m : [x, f]; return `<div class="app" style="--w:${W}px;--c:${c * W}px;--f:${f / 100 * h * (tel ? .92 : .8) + 30}px;left:${x / 100 * w - c * W}px"><i></i><img src="img/${id}.webp" width="${FOTO[id][0]}" height="${FOTO[id][1]}" alt="" draggable="false"></div>`; }).join('');
  pend = $$('.app').map((e, i) => ({e, a: calmo ? 0 : (i % 2 ? .22 : -.22), v: 0, g: 9 + i % 3 * 1.6, x: parseFloat(e.style.left) + parseFloat(e.style.getPropertyValue('--c')), l: parseFloat(e.style.getPropertyValue('--f')) + 60}));
}
$('#appese').addEventListener('pointerdown', e => { const i = $$('.app').indexOf(e.target.closest('.app')); if (i < 0) return; presa = pend[i]; e.target.setPointerCapture(e.pointerId); px = e.clientX; });
$('#appese').addEventListener('pointermove', e => {
  const y = e.clientY - $('#inizio').getBoundingClientRect().top + 30;
  if (presa) { const a = Math.atan2(presa.x - e.clientX, Math.max(80, y)); presa.v = (a - presa.a) * 14; presa.a = Math.max(-1.1, Math.min(1.1, a)); if (calmo) presa.e.style.transform = `rotate(${presa.a}rad)`; }
  else { const i = $$('.app').indexOf(e.target.closest('.app')); if (i >= 0 && !calmo) pend[i].v -= Math.max(-24, Math.min(24, e.clientX - px)) * .035; }
  px = e.clientX;
});
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('#appese').addEventListener(t, () => { if (presa && calmo) { presa.a = 0; presa.e.style.transform = ''; } presa = null; });
const neve = $('#neve'), nx = neve.getContext('2d'); let fiocchi = [];
function misuraNeve() { const d = Math.min(2, devicePixelRatio || 1); neve.width = neve.clientWidth * d; neve.height = neve.clientHeight * d; fiocchi = Array.from({length: Math.min(90, innerWidth / 9 | 0)}, () => ({x: Math.random() * neve.width, y: Math.random() * neve.height, r: (1 + Math.random() * 2.6) * d, f: Math.random() * 6})); }
function giro(t) {
  const dt = Math.min(.033, (t - ultimo) / 1000 || .016); ultimo = t;
  if (!visibile || document.hidden) return;
  for (const p of pend) { if (p !== presa) { p.v += (-p.g * Math.sin(p.a) + Math.sin(t / 1700 + p.x) * .12) * dt; p.v *= 1 - .55 * dt; p.a += p.v * dt; } p.e.style.transform = `rotate(${p.a.toFixed(4)}rad)`; }
  if (S.versione === 'natale') { nx.clearRect(0, 0, neve.width, neve.height); nx.fillStyle = '#ffffffd0'; nx.beginPath(); for (const f of fiocchi) { f.y += f.r * 13 * dt; f.x += Math.sin(t / 1400 + f.f) * f.r * 4 * dt; if (f.y > neve.height + 5) { f.y = -5; f.x = Math.random() * neve.width; } nx.moveTo(f.x + f.r, f.y); nx.arc(f.x, f.y, f.r, 0, 7); } nx.fill(); }
  requestAnimationFrame(giro);
}
new IntersectionObserver(v => { const s = v[0].isIntersecting; if (s && !visibile && !calmo) requestAnimationFrame(giro); visibile = s; mostraBarra(); }, {threshold: .02}).observe($('#inizio'));
document.addEventListener('visibilitychange', () => { if (!document.hidden && visibile && !calmo) requestAnimationFrame(giro); });
addEventListener('scroll', () => {
  const d = scrollY - scorri; scorri = scrollY; $('#testata').classList.toggle('giu', scrollY > innerHeight - 90);
  if (calmo) return; pend.forEach((p, i) => p.v += (i % 2 ? 1 : -1) * Math.max(-30, Math.min(30, d)) * .004);
  $$('[data-lento]').forEach(e => { const r = e.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) e.style.transform = `translateY(${((r.top + r.height / 2 - innerHeight / 2) * e.dataset.lento).toFixed(1)}px) rotate(${((r.top - innerHeight / 3) * e.dataset.lento * .08).toFixed(2)}deg)`; });
}, {passive: true});
let largo = innerWidth; addEventListener('resize', () => { if (innerWidth !== largo) { largo = innerWidth; appendi(); misuraNeve(); } });
$('#ghirlanda').innerHTML = Array.from({length: Math.max(9, innerWidth / 62 | 0)}, (_, i) => `<i style="--y:${Math.round(8 + Math.abs(Math.sin(i * .9)) * 30)}px;--d:-${i * .37 % 2.6}s"></i>`).join('');

/* ---------- Applica le impostazioni ---------- */
// Accetta un link intero o solo @nome; da Instagram toglie i codici in coda (?avpt=…)
const social = (k, v) => { v = v.trim(); if (!/[./]/.test(v)) return `https://www.${k}.com/${encodeURIComponent(v.replace(/^@/, ''))}`; return web(k === 'instagram' ? v.replace(/[?#].*$/, '') : v); };
const web = u => /^https?:\/\//i.test(u) ? u : 'https://' + u;
function applica(griglia = true) {
  const nat = S.versione === 'natale'; document.documentElement.dataset.v = nat ? 'natale' : 'classica';
  $('#logo').src = nat ? 'img/logo-natale.webp' : 'img/logo.webp'; $('meta[name=theme-color]').content = nat ? '#97101f' : '#8fd2df';
  $$('[data-t]').forEach(e => { const t = T(e.dataset.t); if ('par' in e.dataset) e.replaceChildren(...t.split(/\n\s*\n/).filter(x => x.trim()).map(x => Object.assign(document.createElement('p'), {textContent: x.trim()}))); else e.textContent = t; });
  const v = []; for (const k of ['tel1', 'tel2']) if (C(k)) v.push(['Telefono', C(k), telHref(C(k))]);
  if (C('whatsapp')) v.push(['WhatsApp', C('whatsapp'), 'https://wa.me/' + C('whatsapp').replace(/\D/g, '').replace(/^(\d{10})$/, '39$1')]);
  if (C('email')) v.push(['Email', C('email'), 'mailto:' + C('email')]);
  if (C('indirizzo')) v.push(['Dove siamo', C('indirizzo'), 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('EG Ceramics ' + C('indirizzo').replace(/\n/g, ' '))]);
  if (C('orari')) v.push(['Orari', C('orari')]);
  for (const k of ['instagram', 'facebook']) if (C(k)) v.push([k === 'instagram' ? 'Instagram' : 'Facebook', 'EG Ceramics', social(k, C(k))]);
  $('#recapiti').innerHTML = v.map(([a, b, h]) => { const t = h ? 'a' : 'div'; return `<${t}${h ? ` href="${esc(h)}"${/^http/.test(h) ? ' target="_blank" rel="noopener"' : ''}` : ''}><small>${a}</small><b>${esc(b)}</b></${t}>`; }).join('');
  $('#legale').textContent = [C('ragione'), C('indirizzo').replace(/\n/g, ', '), C('piva') && 'P. IVA ' + C('piva')].filter(Boolean).join('. ');
  $('#n-tel').href = telHref(C('tel1')); $('#n-tel').hidden = !C('tel1'); $('#n-mail').href = 'mailto:' + C('email'); $('#n-mail').hidden = !C('email');
  if (griglia) { disegnaFiltri(); disegnaGriglia(); disegnaRichiesta(); } else collega();
}

/* ---------- Archivio delle impostazioni ----------
   Sito pubblicato: funzione /api/impostazioni (protetta da password).
   Anteprima dentro Claude: archivio della pagina. Altrimenti solo questo dispositivo. */
let db = null, server = false, password = sessione('chiave') || '';
const unisci = d => { if (d && typeof d === 'object') S = {...S, ...d, testi: {...d.testi}, contatti: {...d.contatti}, nomi: {...d.nomi}, nascosti: [...(d.nascosti || [])], foto: Object.fromEntries(Object.entries({...d.foto}).filter(([k, v]) => daId[k] && /^data:image\/(jpeg|png|webp);base64,/.test(v)))}; };
async function carica() {
  if (inClaude) {
    db = await window.claude.use('db'); if (!db) return;
    const s = await db.collection('sito').get(), d = {foto: {}}; let c = false;
    s.docs.forEach(x => { if (x.id === 'impostazioni') { Object.assign(d, x.data()); c = true; d.foto = d.foto || {}; } }); 
    s.docs.forEach(x => { if (x.id.startsWith('foto-')) { d.foto[x.id.slice(5)] = x.data().dati; c = true; } });
    if (c) unisci(d);
  } else {
    const r = await fetch('/api/impostazioni', {cache: 'no-store'}); if (!r.ok || !/json/.test(r.headers.get('content-type'))) return;
    server = true; unisci(await r.json());
  }
}
const fotoSalvate = new Set();
async function chiama(corpo) { const r = await fetch('/api/impostazioni', {method: 'POST', headers: {'content-type': 'application/json', 'x-password': encodeURIComponent(password)}, body: JSON.stringify(corpo)}); if (!r.ok) throw Object.assign(new Error((await r.json().catch(() => ({}))).errore || 'Salvataggio non riuscito'), {codice: r.status}); }
async function pubblica() {
  const dice = t => $('#p-stato').textContent = t; dice('Salvo…');
  try {
    if (server) { await chiama({impostazioni: S}); dice('Pubblicato: il sito si aggiorna per tutti entro un minuto.'); }
    else if (db) {
      const {foto, ...resto} = S; await db.doc('sito/impostazioni').set(JSON.parse(JSON.stringify(resto)));
      for (const k of [...fotoSalvate]) { await db.doc('sito/foto-' + k).set({dati: foto[k]}); fotoSalvate.delete(k); }
      dice('Salvato in questa anteprima.');
    } else dice('Salvato solo su questo dispositivo: manca il collegamento al server.');
    memoria.scrivi('eg-impostazioni', {...S, foto: {}});
  } catch (e) { dice(e.codice === 401 ? 'Password non valida: chiudi il pannello e rientra.' : 'Non salvato: ' + (e.message || 'riprova tra poco') + '.'); if (e.codice === 401) { password = ''; try { sessionStorage.removeItem('eg-chiave'); } catch {} } }
}

/* ---------- Pannello ---------- */
function apriPannello() { const serve = server && !password; $('#p-accesso').hidden = !serve; $('#p-corpo').hidden = serve; if (!serve) riempi(); if (!$('#pannello').open) $('#pannello').showModal(); }
$('#gestione').onclick = apriPannello;
$('#p-accesso').addEventListener('submit', async e => { e.preventDefault(); password = $('#p-pass').value; const p = $('#p-accesso p'); p.textContent = 'Controllo…'; try { await chiama({prova: true}); sessione('chiave', password); p.textContent = ''; $('#p-pass').value = ''; apriPannello(); } catch (x) { password = ''; p.textContent = x.message; } });
function riempi() {
  $('#v-' + S.versione).checked = true;
  const campo = (g, k, [n, d], lungo) => `<label>${esc(n)}${lungo ? `<textarea id="${g}-${k}" data-g="${g}" data-k="${k}" rows="${k === 'storiaTesto' ? 9 : 2}">${esc(S[g][k] ?? d)}</textarea>` : `<input id="${g}-${k}" data-g="${g}" data-k="${k}" value="${esc(S[g][k] ?? d)}">`}</label>`;
  $('#p-contatti').innerHTML = Object.entries(CONTATTI).map(([k, v]) => campo('contatti', k, v, k === 'indirizzo' || k === 'orari')).join('');
  $('#p-testi').innerHTML = Object.entries(TESTI).map(([k, v]) => campo('testi', k, v, v[1].length > 40)).join('');
  $('#p-prodotti').innerHTML = PRODOTTI.map(p => `<div class="pp"><input type="checkbox" id="vis-${p.id}" data-vis="${p.id}" aria-label="Mostra ${esc(p.cod)}"${S.nascosti.includes(p.id) ? '' : ' checked'}><div class="mini" style="${sfondo(p)}">${figura(p)}</div><div><input id="nome-${p.id}" data-nome="${p.id}" value="${esc(nomeDi(p))}" aria-label="Nome ${esc(p.cod)}"><small>${esc(codice(p))}, ${esc(p.colore || p.mis)}</small></div><label>Foto<input class="sr" type="file" accept="image/*" id="foto-${p.id}" data-foto="${p.id}"></label></div>`).join('');
  disegnaQr();
}
$('#pannello').addEventListener('input', e => {
  const d = e.target.dataset;
  if (d.g) { S[d.g][d.k] = e.target.value; applica(false); if (d.k === 'sito') disegnaQr(); }
  else if (d.nome) S.nomi[d.nome] = e.target.value;
  else if (d.vis) S.nascosti = e.target.checked ? S.nascosti.filter(x => x !== d.vis) : [...S.nascosti, d.vis];
  else return; $('#p-stato').textContent = 'Modifiche non ancora pubblicate.';
});
$('#pannello').addEventListener('change', async e => {
  const d = e.target.dataset;
  if (e.target.name === 'ver') { S.versione = e.target.value; applica(false); pubblica(); }
  else if (d.nome || d.vis) applica();
  else if (d.foto && e.target.files[0]) {
    try { const u = URL.createObjectURL(e.target.files[0]); S.foto[d.foto] = await miniatura(u, 480); URL.revokeObjectURL(u); fotoSalvate.add(d.foto); e.target.closest('.pp').querySelector('.mini').innerHTML = figura(daId[d.foto]); applica(); $('#p-stato').textContent = 'Foto pronta. Tocca “Salva e pubblica”.'; }
    catch { $('#p-stato').textContent = 'Questa immagine non si apre: prova con un JPG o un PNG.'; }
  }
});
$('#p-salva').onclick = pubblica;
$('#p-orig').onclick = e => { const b = e.target; if (b.dataset.ok) { S.testi = {}; delete b.dataset.ok; b.textContent = 'Ripristina i testi iniziali'; applica(); riempi(); $('#p-stato').textContent = 'Testi iniziali ripristinati, non ancora pubblicati.'; } else { b.dataset.ok = 1; b.textContent = 'Tocca di nuovo per confermare'; setTimeout(() => { delete b.dataset.ok; b.textContent = 'Ripristina i testi iniziali'; }, 4000); } };
function disegnaQr() {
  const u = C('sito') ? web(C('sito')) : (server ? location.origin : ''), c = $('#qr');
  c.hidden = $('#qr-salva').hidden = !u; $('#qr-dice').textContent = u ? 'Porta a ' + u : 'Scrivi l’indirizzo definitivo del sito in “Contatti”: qui comparirà il QR code pronto da stampare.';
  if (!u || !window.qrcode) return; const q = qrcode(0, 'M'); q.addData(u); q.make();
  const n = q.getModuleCount(), k = Math.ceil(1200 / (n + 8)); c.width = c.height = (n + 8) * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.width); x.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) if (q.isDark(r, i)) x.fillRect((i + 4) * k, (r + 4) * k, k, k);
}
$('#qr-salva').onclick = () => $('#qr').toBlob(async b => { $('#qr-dice').textContent = await salva('QR-EG-Ceramics.png', b) ? 'QR code scaricato.' : 'QR code non scaricato.'; });

/* ---------- Avvio ---------- */
unisci(memoria.leggi('eg-impostazioni', null));
applica(); appendi(); misuraNeve(); if (!calmo) requestAnimationFrame(giro);
carica().then(() => applica()).catch(e => console.warn('Impostazioni non lette', e)).finally(() => {
  window.claude?.hot?.ready?.(d => { if (d?.bozza) { S = d.bozza; applica(); } });
  if (location.hash === '#gestione') apriPannello();
});
$('#pannello').addEventListener('input', () => window.claude?.hot?.snapshot?.(() => ({bozza: S})));
}
