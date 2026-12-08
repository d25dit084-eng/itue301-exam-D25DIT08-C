// Measures GET /hubs response time for 3 MISS and 3 HIT requests: node test/measure.js
const BASE = process.env.BASE || 'http://localhost:5000/api/v1';
const json = (t) => ({ 'Content-Type': 'application/json', ...(t && { Authorization: `Bearer ${t}` }) });
const timed = async (url) => { const s = performance.now(); const r = await fetch(url); await r.json(); return { ms: performance.now() - s, cache: r.headers.get('x-cache') }; };

(async () => {
  const login = await (await fetch(`${BASE}/auth/login`, { method: 'POST', headers: json(), body: JSON.stringify({ email: 'agent@swiftparcel.test', password: 'agent123' }) })).json();
  const hubs = (await (await fetch(`${BASE}/hubs`)).json()).hubs;
  const id = hubs[0]._id;
  const miss = [], hit = [];
  for (let i = 0; i < 3; i++) {
    await fetch(`${BASE}/hubs/${id}`, { method: 'PATCH', headers: json(login.token) }); // invalidates cache
    const m = await timed(`${BASE}/hubs`); const h = await timed(`${BASE}/hubs`);
    if (m.cache !== 'MISS' || h.cache !== 'HIT') throw new Error(`unexpected cache state ${m.cache}/${h.cache}`);
    miss.push(m.ms); hit.push(h.ms);
  }
  await fetch(`${BASE}/hubs/${id}`, { method: 'PATCH', headers: json(login.token) }); // 4th toggle -> restore original state
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  console.log('| Run | MISS (ms) | HIT (ms) |\n|---|---|---|');
  for (let i = 0; i < 3; i++) console.log(`| ${i + 1} | ${miss[i].toFixed(2)} | ${hit[i].toFixed(2)} |`);
  console.log(`| **Average** | **${avg(miss).toFixed(2)}** | **${avg(hit).toFixed(2)}** |`);
})();
