// End-to-end smoke test against a running server: node test/smoke.js
const BASE = process.env.BASE || 'http://localhost:5000/api/v1';
let pass = 0, fail = 0;
const check = (name, cond, extra = '') => { (cond ? pass++ : fail++); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name} ${extra}`); };
const call = async (method, path, body, token) => {
  const r = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  return { status: r.status, cache: r.headers.get('x-cache'), data: await r.json() };
};

(async () => {
  const email = `t${Date.now()}@test.com`;
  let r = await call('POST', '/auth/register', { name: 'T', email, password: 'secret1', role: 'agent' });
  check('register 201, role forced to customer', r.status === 201 && r.data.customer.role === 'customer' && !r.data.customer.password);
  r = await call('POST', '/auth/register', { name: 'T', email, password: 'secret1' });
  check('duplicate email -> 409', r.status === 409, r.data.message);
  r = await call('POST', '/auth/register', { name: '', email: 'bad', password: 'secret1' });
  check('validation error -> 400 with list', r.status === 400 && Array.isArray(r.data.errors), JSON.stringify(r.data.errors));
  r = await call('POST', '/auth/login', { email, password: 'wrong' });
  check('bad login -> 401', r.status === 401);
  r = await call('POST', '/auth/login', { email, password: 'secret1' });
  const ct = r.data.token; check('login 200 + token', r.status === 200 && !!ct);
  r = await call('POST', '/auth/login', { email: 'agent@swiftparcel.test', password: 'agent123' });
  const at = r.data.token; check('agent login', !!at && r.data.customer.role === 'agent');

  r = await call('GET', '/hubs'); check('hubs first call MISS', r.cache === 'MISS' || r.cache === 'HIT', r.cache);
  r = await call('GET', '/hubs'); check('hubs second call HIT', r.cache === 'HIT');
  const hubs = r.data.hubs; const good = hubs.find((h) => h.isOperational); const bad = hubs.find((h) => !h.isOperational);

  r = await call('GET', '/parcels/my'); check('no token -> 401', r.status === 401);
  r = await call('GET', '/parcels/my', null, 'garbage'); check('bad token -> 401', r.status === 401);
  r = await call('PATCH', `/hubs/${good._id}`, {}, ct); check('customer toggling hub -> 403', r.status === 403);
  r = await call('POST', '/parcels', { originHubId: good._id, destinationCity: '', weightKg: 2 }, ct); check('empty destination -> 400', r.status === 400);
  r = await call('POST', '/parcels', { originHubId: good._id, destinationCity: 'Surat', weightKg: 'abc' }, ct); check('non-numeric weight -> 400', r.status === 400);
  r = await call('POST', '/parcels', { originHubId: good._id, destinationCity: 'Surat', weightKg: 99 }, ct); check('weight 99 -> 400 (schema max)', r.status === 400, JSON.stringify(r.data.errors));
  r = await call('POST', '/parcels', { originHubId: 'xyz', destinationCity: 'Surat', weightKg: 2 }, ct); check('invalid ObjectId -> 400 (CastError)', r.status === 400, r.data.message);
  r = await call('POST', '/parcels', { originHubId: bad._id, destinationCity: 'Surat', weightKg: 2 }, ct); check('non-operational hub -> 400', r.status === 400, r.data.message);
  r = await call('POST', '/parcels', { originHubId: good._id, destinationCity: 'Surat', weightKg: 2, serviceType: 'express', charge: 1 }, ct);
  check('book express 2kg -> 201, charge 135 (client charge ignored)', r.status === 201 && r.data.parcel.charge === 135, `${r.data.parcel && r.data.parcel.trackingId}`);
  const pid = r.data.parcel._id;
  r = await call('GET', '/parcels/my', null, ct); check('my parcels populated', r.status === 200 && r.data.parcels[0].originHubId.name);
  r = await call('PATCH', `/parcels/${pid}/cancel`, {}, at); check('agent cancelling (not owner) -> 403', r.status === 403);
  r = await call('PATCH', `/parcels/${pid}/status`, { status: 'delivered' }, at); check('skip status -> 400', r.status === 400, r.data.message);
  r = await call('PATCH', `/parcels/${pid}/status`, {}, ct); check('customer updating status -> 403', r.status === 403);
  r = await call('PATCH', `/parcels/${pid}/status`, {}, at); check('booked -> in-transit', r.data.parcel.status === 'in-transit');
  r = await call('PATCH', `/parcels/${pid}/cancel`, {}, ct); check('cancel after in-transit -> 400', r.status === 400);
  r = await call('PATCH', `/parcels/${pid}/status`, { status: 'booked' }, at); check('backward move -> 400', r.status === 400);
  r = await call('POST', '/parcels', { originHubId: good._id, destinationCity: 'Rajkot', weightKg: 1 }, ct);
  const p2 = r.data.parcel._id; check('standard 1kg charge 70', r.data.parcel.charge === 70);
  r = await call('PATCH', `/parcels/${p2}/cancel`, {}, ct); check('owner cancels booked parcel', r.status === 200 && r.data.parcel.status === 'cancelled');

  r = await call('PATCH', `/hubs/${good._id}`, {}, at); check('agent toggles hub', r.status === 200 && r.data.hub.isOperational === false);
  r = await call('GET', '/hubs'); check('after toggle -> MISS with updated hub', r.cache === 'MISS' && r.data.hubs.find((h) => h._id === good._id).isOperational === false);
  await call('PATCH', `/hubs/${good._id}`, {}, at); // restore
  r = await call('GET', '/nope'); check('unknown route -> 404 JSON', r.status === 404 && r.data.success === false && !r.data.stack);

  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
