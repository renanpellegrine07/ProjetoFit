/* Service worker do Meu Treino ME200.
   Cada versão tem um cache próprio e completo. Ele só existe depois que TODOS os arquivos chegaram com a assinatura certa.
   Os registros pessoais ficam no IndexedDB e no localStorage: nada aqui toca neles. */
const ID = '65659a2c4587cf32'; // carimbado por ferramentas/gerar-versao: muda a cada versão e faz o iPhone perceber a atualização
importScripts('versao.js?v=' + ID);
const V = self.ME200_VERSAO, PREFIXO = 'me200-app-', CACHE = PREFIXO + V.id, ESTADO = 'me200-estado', BASE = new URL('./', self.location).href;
const url = f => BASE + f, tipo = f => ({ html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', webmanifest: 'application/manifest+json', png: 'image/png', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8' }[f.split('.').pop()] || 'application/octet-stream');
const hash = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
const leEstado = async () => { try { return await (await (await caches.open(ESTADO)).match(url('estado')))?.json() || {}; } catch { return {}; } };
const poeEstado = async e => (await caches.open(ESTADO)).put(url('estado'), new Response(JSON.stringify(e)));

/* arquivo igual ao que já está no aparelho é reaproveitado; o resto é baixado sem passar por cache e conferido */
async function baixa(f, h, antigos) {
  for (const c of antigos) { const r = await c.match(url(f)); if (r && r.headers.get('x-me200') === h) return r; }
  for (const modo of ['reload', 'no-store']) { const r = await fetch(url(f) + '?h=' + h.slice(0, 12), { cache: modo, credentials: 'same-origin' }); if (!r.ok) throw new Error(f + ': resposta ' + r.status); const b = await r.arrayBuffer(); if (await hash(b) === h) return new Response(b, { headers: { 'content-type': tipo(f), 'x-me200': h } }); }
  throw new Error(f + ': conteúdo diferente do esperado');
}
async function instala() {
  const antigos = await Promise.all((await caches.keys()).filter(k => k.startsWith(PREFIXO) && k !== CACHE).map(k => caches.open(k)));
  try { const lista = Object.entries(V.arquivos), res = await Promise.all(lista.map(([f, h]) => baixa(f, h, antigos))), c = await caches.open(CACHE); await Promise.all(lista.map(([f], i) => c.put(url(f), res[i])));
    /* versao.js não cabe na própria lista de assinaturas: é gravado a partir do que este service worker já leu */
    await c.put(url('versao.js'), new Response('self.ME200_VERSAO = ' + JSON.stringify(V) + ';', { headers: { 'content-type': tipo('versao.js') } })); }
  catch (e) { await caches.delete(CACHE); await avisa({ tipo: 'falhou', erro: String(e.message || e) }); throw e; }
}
const avisa = async m => { for (const c of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) c.postMessage(m); };
self.addEventListener('install', e => e.waitUntil(instala()));

/* Baixar não é trocar: a versão nova fica pronta ao lado e só entra em uso quando a pessoa aceita ("ativar").
   A anterior continua guardada até a nova provar que abre. */
self.addEventListener('activate', e => e.waitUntil((async () => {
  let s = await leEstado(); if (!s.atual || !await caches.has(s.atual)) await poeEstado(s = { atual: CACHE, anterior: null, confirmada: true, tentativas: 0 });
  for (const k of await caches.keys()) if (k.startsWith(PREFIXO) && ![CACHE, s.atual, s.anterior].includes(k)) await caches.delete(k); await self.clients.claim();
})()));
const disponivel = async s => !!s.atual && s.atual !== CACHE && s.rejeitada !== CACHE && await caches.has(CACHE);

self.addEventListener('message', e => { const m = e.data || {}, fim = p => e.waitUntil(p), diz = x => e.ports[0]?.postMessage(x);
  if (m.tipo === 'ativar') fim((async () => { const s = await leEstado(); if (await disponivel(s)) await poeEstado({ atual: CACHE, anterior: s.atual, confirmada: false, tentativas: 0 }); diz({ ok: true }); self.skipWaiting(); })());
  if (m.tipo === 'abriu') fim((async () => { const s = await leEstado(); if (s.atual === PREFIXO + m.id && (!s.confirmada || s.tentativas)) await poeEstado({ ...s, confirmada: true, tentativas: 0 }); })());
  if (m.tipo === 'estado') fim((async () => { const s = await leEstado(), at = s.atual || CACHE, c = await caches.open(at), l = [...Object.keys(V.arquivos), 'versao.js']; let n = 0; if (at === CACHE) for (const f of l) { if (await c.match(url(f))) n++; } else n = (await c.keys()).length; diz({ arquivos: n, total: at === CACHE ? l.length : n, versao: at.slice(PREFIXO.length), voltou: !!s.voltou, disponivel: await disponivel(s), nova: V.app, notas: V.notas || '' }); })()); });

/* navegação e arquivos do aplicativo saem do aparelho; o que não for do aplicativo segue para a rede sem ser guardado */
self.addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(BASE) || u.searchParams.has('h')) return;
  const nav = r.mode === 'navigate', f = nav ? 'index.html' : u.pathname.slice(new URL(BASE).pathname.length); if (nav && !['', 'index.html'].includes(u.pathname.slice(new URL(BASE).pathname.length))) return;
  e.respondWith((async () => { let s = await leEstado();
    if (nav && s.atual && !s.confirmada) { s = { ...s, tentativas: (s.tentativas || 0) + 1 }; if (s.tentativas > 3 && s.anterior && await caches.has(s.anterior)) s = { atual: s.anterior, anterior: null, confirmada: true, tentativas: 0, voltou: true, rejeitada: s.atual }; await poeEstado(s); }
    const c = s.atual && await caches.has(s.atual) ? s.atual : CACHE, g = await (await caches.open(c)).match(url(f)); return g || fetch(r); })()); });
