// THEO2 — service worker minimal : réseau d'abord (les mises à jour arrivent tout de suite),
// copie locale des pages/icônes uniquement pour ouvrir l'app hors connexion.
// Aucune donnée Supabase n'est mise en cache (requêtes d'un autre domaine = ignorées).
const CACHE = 'theo2-shell-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(CACHE).then(ch => ch.put(r, c)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || caches.match('admin.html')))
  );
});
