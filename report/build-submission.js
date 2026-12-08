const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root='C:/Users/Sandhyakunj/Downloads/25dit084', ev=root+'/report/evidence';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const rd=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const find=b=>['.png','.jpg'].map(e=>`${ev}/${b}${e}`).find(fs.existsSync);
const img=b=>{const f=find(b);return `<img src="data:image/${f.endsWith('png')?'png':'jpeg'};base64,${fs.readFileSync(f).toString('base64')}">`};
const secs=[
 ['Figure 1 - My Parcels page (React)',['frontend/src/pages/MyParcelsPage.jsx','frontend/src/components/ParcelCard.jsx','frontend/src/components/StatusPill.jsx'],['01-my-parcels'],'My Parcels page showing ParcelCards, status pills, stat tiles and the status filter.'],
 ['Figure 2 - POST /api/v1/parcels returns 201',['backend/routes/parcelRoutes.js','backend/middleware/validateParcel.js','backend/controllers/parcelController.js','backend/utils/charge.js','backend/utils/trackingId.js'],['02-post-parcel-201'],'POST /api/v1/parcels returning HTTP 201 with the generated trackingId.'],
 ['Figure 3 - Error handling (400 / 409)',['backend/middleware/errorHandler.js','backend/controllers/authController.js'],['03-error-handling'],'Meaningful JSON errors: 400 validation and 409 duplicate key.'],
 ['Figure 4 - Lazy loading and bundle chunk',['frontend/src/App.jsx'],['04a-build-output','04b-network-slow3g'],'Production build shows the separate AgentPanel chunk (top); DevTools Network tab (3G, cache disabled) loads it only when /agent is opened (bottom).'],
 ['Figure 5 - Hub caching (X-Cache MISS / HIT)',['backend/controllers/hubController.js','backend/utils/cache.js','backend/routes/hubRoutes.js'],['05-cache-miss-hit'],'GET /api/v1/hubs: X-Cache MISS then HIT.'],
 ['Figure 6 - Event emitter and middleware logging',['backend/app.js','backend/middleware/requestLogger.js','backend/events/parcelEvents.js','backend/listeners/notificationListener.js'],['06-notify-console'],'Backend console: request log line appears before [NOTIFY] done.'],
 ['Figure 7 - Mongoose schema stored in MongoDB',['backend/models/Parcel.js'],['07-mongodb-compass'],'MongoDB Compass: saved Parcel document in the parcels collection.'],
];
const css=`@page{size:A4;margin:14mm}body{font-family:Segoe UI,Arial,sans-serif;color:#111;font-size:10.5pt}
h1{font-size:19pt;margin:0}h2{font-size:13.5pt;border-bottom:2px solid #14532d;padding-bottom:3pt;margin:0 0 8pt}h3{font-size:10pt;margin:10pt 0 3pt;font-family:Consolas,monospace;color:#14532d}
pre{background:#f6f8fa;border:1px solid #d0d7de;padding:6pt;font:7.6pt/1.3 Consolas,monospace;white-space:pre-wrap;word-break:break-all;margin:0}
.pb{page-break-before:always}figure{margin:0;text-align:center;page-break-inside:avoid}figure img{max-width:100%;max-height:112mm;border:1px solid #bbb;margin-bottom:4pt;display:block;margin-left:auto;margin-right:auto}figcaption{font-size:9pt;color:#444;margin-top:3pt}
.meta{color:#444;margin:4pt 0 10pt}`;
let body=`<h1>ITUE301 Set A - SwiftParcel Courier Booking &amp; Tracking System</h1><p class="meta"><b>Roll no.:</b> D25DIT084 &nbsp;|&nbsp; <b>Practical Examination Work</b> - source code and output screenshots<br>Repository: https://github.com/d25dit084-eng/itue301-exam-D25DIT08-C</p>`;
secs.forEach(([t,files,shots,cap],i)=>{
  body+=`<div class="${i?'pb':''}"><h2>${t}</h2>`+files.map(f=>`<h3>${f}</h3><pre>${esc(rd(f))}</pre>`).join('')+`</div><div class="pb"><h2>${t} - Output</h2><figure>${shots.map(img).join('')}<figcaption>${cap}</figcaption></figure></div>`;
});
const out=process.env.TEMP+'/sub/s.html';fs.writeFileSync(out,`<!doctype html><meta charset=utf-8><style>${css}</style><body>${body}`);
const pdf='C:/Users/Sandhyakunj/Downloads/D25DIT084_Practical_Examination.pdf';
spawnSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-pdf-header-footer','--print-to-pdf='+pdf,'file:///'+out.split(String.fromCharCode(92)).join('/')],{stdio:'ignore'});
console.log(fs.statSync(pdf).size);
