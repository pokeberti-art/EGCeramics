// Legge e salva le impostazioni del sito su Cloudflare KV (binding "SITO").
// Per salvare serve la password (variabile segreta PASSWORD_SITO).
const T = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const json = (dati, status = 200) => new Response(JSON.stringify(dati), { status, headers: T });
const impronta = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));

export async function onRequestGet({ env }) {
  if (!env.SITO) return json({ errore: 'Collega l’archivio KV con il nome SITO' }, 503);
  return new Response((await env.SITO.get('impostazioni')) || '{}', { headers: T });
}

export async function onRequestPost({ request, env }) {
  if (!env.SITO) return json({ errore: 'Collega l’archivio KV con il nome SITO' }, 503);
  const giusta = env.PASSWORD_SITO || '';
  if (giusta.length < 10) return json({ errore: 'Imposta PASSWORD_SITO su Cloudflare, almeno 10 caratteri' }, 503);
  let data = ''; try { data = decodeURIComponent(request.headers.get('x-password') || ''); } catch {}
  const [a, b] = await Promise.all([impronta(data), impronta(giusta)]);
  let diverse = 0; for (let i = 0; i < a.length; i++) diverse |= a[i] ^ b[i];
  if (diverse) { await new Promise(r => setTimeout(r, 1200)); return json({ errore: 'Password non valida' }, 401); }

  const testo = await request.text();
  if (testo.length > 3_000_000) return json({ errore: 'Troppe foto: il salvataggio supera 3 MB' }, 413);
  let corpo; try { corpo = JSON.parse(testo); } catch { return json({ errore: 'Dati non validi' }, 400); }
  if (corpo.prova) return json({ ok: true });
  const s = corpo.impostazioni;
  if (!s || typeof s !== 'object' || !['natale', 'classica'].includes(s.versione)) return json({ errore: 'Dati non validi' }, 400);
  const { versione, testi = {}, contatti = {}, nomi = {}, nascosti = [], foto = {} } = s;
  await env.SITO.put('impostazioni', JSON.stringify({ versione, testi, contatti, nomi, nascosti, foto }));
  return json({ ok: true });
}
