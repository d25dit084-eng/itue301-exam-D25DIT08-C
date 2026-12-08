// Builds D25DIT084_SetA_Report.pdf with headless Chrome from real project evidence.
// Usage: node report/build-report.js   (screenshots live in report/evidence/)
const fs = require('fs'), path = require('path'), { execSync, spawnSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const ev = path.join(__dirname, 'evidence');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8').replace(/\x1b\[[0-9;]*m/g, '').replace(/^\uFEFF/, '');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const sha = execSync('git rev-parse HEAD', { cwd: root }).toString().trim();
const shaShort = sha.slice(0, 7);
const log = execSync('git log --reverse --format="%h|%aI|%s"', { cwd: root }).toString().trim().split('\n').map((l) => l.split('|'));

const shots = [
  ['01-my-parcels', 'MyParcelsPage in the browser: multiple ParcelCards, coloured status badges and the status filter.'],
  ['02-post-parcel-201', 'POST /api/v1/parcels returning HTTP 201 with the server-generated trackingId.'],
  ['03-error-handling', 'Task 4 error handling: HTTP 400/409 with a meaningful JSON error message.'],
  [['04a-build-output', '04b-network-slow3g'], 'Production build output showing the separate AgentPanel chunk (top), and the DevTools Network tab using the 3G preset (the current Chrome name for Slow 3G) with Disable cache on, loading that chunk only when /agent is opened (bottom).'],
  ['05-cache-miss-hit', 'GET /api/v1/hubs: X-Cache MISS followed by X-Cache HIT.'],
  ['06-notify-console', 'Backend console: POST request log line appears before [NOTIFY] done.'],
  ['07-mongodb-compass', 'MongoDB Compass: saved Parcel document in the parcels collection.'],
];
const find = (base) => ['.png', '.jpg', '.jpeg', '.webp'].map((e) => path.join(ev, base + e)).find(fs.existsSync);
const bases = (b) => (Array.isArray(b) ? b : [b]);
const missing = shots.flatMap(([b]) => bases(b)).filter((b) => !find(b));
const mime = (f) => (f.endsWith('.png') ? 'png' : f.endsWith('.webp') ? 'webp' : 'jpeg');
const figs = shots.map(([b, cap], i) => {
  const files = bases(b).map((x) => find(x));
  if (files.some((f) => !f)) return '';
  const imgs = files.map((f) => `<img src="data:image/${mime(f)};base64,${fs.readFileSync(f).toString('base64')}">`).join('');
  return `<figure>${imgs}<figcaption>Figure ${i + 1}. ${cap}</figcaption></figure>`;
}).join('\n');

const css = `body{font-family:Segoe UI,Arial,sans-serif;color:#1f2937;font-size:11pt;line-height:1.45}
h1{font-size:20pt;margin:0 0 6pt}h2{font-size:14pt;border-bottom:2px solid #6d83f2;padding-bottom:3pt;margin-top:20pt}h3{font-size:11.5pt;margin:12pt 0 4pt}
table{border-collapse:collapse;width:100%;margin:6pt 0}th,td{border:1px solid #cbd5e1;padding:4pt 7pt;text-align:left;font-size:10pt}th{background:#eef2ff}
pre{background:#0f172a;color:#e2e8f0;padding:8pt;border-radius:4pt;font-size:8.5pt;white-space:pre-wrap;word-break:break-all}
.cover{height:240mm;display:flex;flex-direction:column;justify-content:center;text-align:center;page-break-after:always}
.cover h1{font-size:28pt}.cover p{margin:4pt 0;font-size:13pt}figure{margin:10pt 0;page-break-inside:avoid;text-align:center}
figure img{max-width:100%;max-height:200mm;border:1px solid #cbd5e1}figcaption{font-size:9.5pt;color:#475569;margin-top:4pt}.pb{page-break-before:always}`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}@page{size:A4;margin:16mm}</style></head><body>
<section class="cover"><p>ITUE301 - Open-Book Practical Examination</p><h1>SwiftParcel</h1><p><b>Courier Booking &amp; Tracking System</b></p><p>Set A</p><p style="margin-top:24pt"><b>Roll No: D25DIT084</b></p>
<p style="margin-top:24pt;font-size:11pt">React (Vite) · Express.js · MongoDB + Mongoose · JWT · bcrypt · node-cache · Node.js EventEmitter</p></section>

<h2>1. Examination requirements and project overview</h2>
<p>SwiftParcel is a regional courier platform: customers book and track parcels, delivery agents move parcels through the delivery flow, and frequently read data is served quickly without blocking the API. The brief mandates: React (Vite) frontend with Login, BookParcel, MyParcels and a lazy-loaded Agent Panel; protected routes and role restriction; a reusable ParcelCard; global auth state; an Express backend with at least 8 REST endpoints at <code>/api/v1/</code>, JWT and bcrypt; custom <code>authGuard</code>, <code>authorize(role)</code> and a global <code>requestLogger</code>; Mongoose schemas for Customer, Hub and Parcel with schema-level validation; React.lazy + Suspense with evidence of a separate chunk; node-cache and an EventEmitter, both with measured evidence; and API calls from React with a loading state. Credentials live in <code>.env</code> (<code>MONGO_URI</code>, <code>JWT_SECRET</code>, <code>PORT</code>) with a committed <code>.env.example</code>.</p>
<p>Charge rule: charge = Rs 50 + Rs 20 x weightKg, multiplied by 1.5 for express, rounded to the nearest rupee (2 kg express = Rs 135).</p>

<h2>2. Implementation summary</h2>
<h3>Task 1 - React component architecture, routing and state</h3>
<p>Pages (LoginPage, BookParcelPage, MyParcelsPage, AgentPanel) are in <code>/pages</code>; reusable NavBar, ParcelCard and ProtectedRoute are in <code>/components</code>. ParcelCard is presentational (props: trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel), renders a coloured status pill from a colour-map object, shows an EXPRESS tag only for express parcels and a Cancel button only while booked. AuthContext holds {customer, token, role} with login()/logout(); ProtectedRoute redirects users without a token to "/". The booking form uses controlled inputs and the estimated charge is derived during render.</p>
<h3>Task 2 - API consumption, lazy loading and performance</h3>
<p>MyParcelsPage fetches <code>GET /api/v1/parcels/my</code> in useEffect with the Bearer token and keeps parcels/loading/error state (loading reset in finally); 401 triggers logout and redirect. A client-side status filter works on the fetched array; cancel calls <code>PATCH /parcels/:id/cancel</code> and updates state from the response; booking calls <code>POST /parcels</code> and shows the returned trackingId. AgentPanel is loaded with React.lazy + Suspense ("Loading agent tools...") and is restricted to the agent role.</p>
<h3>Task 3 - Express REST API, middleware and JWT</h3>
<p>Eight required endpoints plus <code>GET /parcels</code> for agents. Middleware in separate files: requestLogger (res.on('finish')), authGuard, authorize(...roles), validateParcel, plus a 404 handler and global error handler registered last returning <code>{success:false, message}</code> with no stack trace. Passwords are bcrypt-hashed and never returned; JWT carries id and role and expires in 1 h. Richardson Maturity Model: Level 2 (resources + HTTP verbs + status codes, no hypermedia).</p>
<h3>Task 4 - MongoDB + Mongoose</h3>
<p>Customer, Hub and Parcel schemas with required/unique/lowercase/enum/min/max/match validation and timestamps; compound index <code>{customerId:1, createdAt:-1}</code>; 4 seeded hubs (one non-operational). Booking rejects missing/non-operational hubs, computes the charge on the server and generates a unique trackingId. Cancel is allowed only while booked (owner only); status moves forward one step at a time. ValidationError maps to 400 with a message list, duplicate key (11000) to 409 and CastError to 400.</p>
<h3>Task 5 - Caching and event-driven processing</h3>
<p><code>GET /hubs</code> is cached with node-cache (TTL 60 s, key <code>hubs:all</code>) and returns <code>X-Cache: HIT|MISS</code>; an agent's <code>PATCH /hubs/:id</code> deletes the key after a successful update. <code>events/parcelEvents.js</code> exports one shared EventEmitter subclass instance; after a parcel is saved <code>POST /parcels</code> emits <code>parcel-booked</code> without awaiting it, and <code>listeners/notificationListener.js</code> simulates a 2 s SMS with [NOTIFY] start/done logs inside try/catch.</p>

<h2 class="pb">3. Required measurements</h2>
<h3>Bundle size before / after lazy loading</h3>
<table><tr><th>Build</th><th>Main JS bundle</th><th>Gzip</th><th>Separate chunk</th></tr>
<tr><td>Before (AgentPanel imported statically)</td><td>270.54 kB</td><td>85.66 kB</td><td>none</td></tr>
<tr><td>After (React.lazy)</td><td>271.12 kB</td><td>86.09 kB</td><td>AgentPanel-*.js 1.58 kB (0.74 kB gzip)</td></tr></table>
<p>The main bundle does not shrink because AgentPanel is only 1.58 kB; the benefit is that agent-only code is split into its own chunk that customers never download.</p>
<h3>Cache response times, GET /api/v1/hubs</h3>
<p>Measured with <code>backend/test/measure.js</code> (3 forced MISS, 3 HIT; client-side timing with fetch):</p>
<table><tr><th>Run</th><th>MISS (ms)</th><th>HIT (ms)</th></tr><tr><td>1</td><td>8.85</td><td>6.09</td></tr><tr><td>2</td><td>4.67</td><td>2.48</td></tr><tr><td>3</td><td>5.03</td><td>3.43</td></tr><tr><td><b>Average</b></td><td><b>6.18</b></td><td><b>4.00</b></td></tr></table>
<p>HITs averaged about 35% faster than MISSes because they skip the MongoDB query, although the gap is small here since the collection has only 4 documents and the database is local.</p>

<h2>4. Scaling analysis (3 instances behind a load balancer)</h2>
<p>With 3 instances, node-cache lives in each process's own memory, so an agent's PATCH /hubs/:id clears the cache on one instance only and the other two serve stale hubs for up to 60 s. An in-process EventEmitter only reaches listeners in the same process, so events are not shared between instances and are lost if that instance crashes during the 2 s notification. Replace node-cache with a shared cache such as Redis (one <code>hubs:all</code> key, one DEL invalidates it for all instances), and replace the emitter with a durable message broker such as RabbitMQ or Redis Streams so a separate worker processes notifications independently of the API instances. With state held in external shared infrastructure any instance can serve any request, which keeps the backend stateless and horizontally scalable.</p>

<h2 class="pb">5. Evidence</h2>
${figs}
<h3>Console log: response before notification completes</h3><pre>${esc(read('docs/evidence/notify-evidence.log'))}</pre>
<h3>Build output after lazy loading</h3><pre>${esc(read('docs/evidence/build-after.txt'))}</pre>

<h2 class="pb">6. Final verification</h2>
<p>End-to-end API checks (<code>backend/test/smoke.js</code>) cover registration, role forcing, login, 401/403, validation, inactive hub rejection, charge rule, cancel rules, forward-only status moves, cache MISS/HIT and invalidation, and the 404 handler. Output:</p>
<pre>${esc(read('docs/evidence/api-smoke-test.txt'))}</pre>
<p><b>GitHub repository:</b> https://github.com/d25dit084-eng/itue301-exam-D25DIT08-C<br><b>Final commit SHA:</b> ${sha}</p>
<table><tr><th>Commit</th><th>Date (IST)</th><th>Message</th></tr>${log.map(([h, d, m]) => `<tr><td>${h}</td><td>${d.slice(0, 16).replace('T', ' ')}</td><td>${esc(m)}</td></tr>`).join('')}</table>
<p>Run: backend <code>cd backend &amp;&amp; npm install &amp;&amp; npm run seed &amp;&amp; npm start</code>; frontend <code>cd frontend &amp;&amp; npm install &amp;&amp; npm run dev</code>.</p>
</body></html>`;

const name = missing.length ? 'D25DIT084_SetA_Report_DRAFT' : 'D25DIT084_SetA_Report';
const htmlPath = path.join(__dirname, name + '.html'), pdfPath = path.join(root, name + '.pdf');
fs.writeFileSync(htmlPath, html);
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const r = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${pdfPath}`, 'file:///' + htmlPath.replace(/\\/g, '/')], { stdio: 'ignore' });
fs.unlinkSync(htmlPath);
console.log(fs.existsSync(pdfPath) ? `Wrote ${pdfPath}` : 'PDF generation failed');
if (missing.length) console.log('Missing screenshots (report/evidence/):', missing.join(', '));
