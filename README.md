# SwiftParcel - Courier Booking & Tracking System

**Roll no.:** D25DIT084 · **Repository:** https://github.com/d25dit084-eng/itue301-exam-D25DIT08-C

ITUE301 practical examination (roll no. D25DIT084, Set A). Customers book and track parcels, delivery agents move parcels through the delivery flow, and hub data is served from an in-memory cache.

**Stack:** React 19 (Vite) · React Router · Express 5 · MongoDB + Mongoose · jsonwebtoken · bcrypt · node-cache · Node.js `EventEmitter`

```
backend/
  config/        MongoDB connection
  models/        Customer, Hub, Parcel (Mongoose schemas)
  controllers/   auth, hub, parcel business logic
  routes/        /api/v1 routers
  middleware/    requestLogger, authGuard, authorize, validateParcel, errorHandler (404 + global)
  events/        parcelEvents.js (shared EventEmitter)
  listeners/     notificationListener.js
  utils/         cache, charge, trackingId, seed
  test/          smoke.js (API checks), measure.js (cache timings)
frontend/src/
  components/    NavBar, ParcelCard, ProtectedRoute
  pages/         LoginPage, BookParcelPage, MyParcelsPage, AgentPanel (lazy)
  context/       AuthContext
  api/           fetch client
docs/evidence/   Build output, network log, cache timings, notify log, API test run
report/          Final PDF report and screenshots
```

## MongoDB setup
1. Install MongoDB Community Server and make sure it is running on `mongodb://127.0.0.1:27017` (or use a MongoDB Atlas URI).
2. Copy the env files and fill them in (the real `.env` files are git-ignored):
   ```bash
   cd backend  && cp .env.example .env     # MONGO_URI, JWT_SECRET, PORT
   cd ../frontend && cp .env.example .env  # VITE_API_URL
   ```
3. Seed the database (4 hubs, one with `isOperational: false`, plus a demo customer and a demo agent):
   ```bash
   cd backend && npm install && npm run seed
   ```

| Demo account | Email | Password | Role |
|---|---|---|---|
| Customer | customer@swiftparcel.test | customer123 | customer |
| Agent | agent@swiftparcel.test | agent123 | agent (set directly in the DB; `/register` always creates customers) |

## Run
**Backend** (port 5000): `cd backend && npm start` (same as `node server.js`)

**Frontend** (port 5173): `cd frontend && npm install && npm run dev`  
Production build: `npm run build` then `npm run preview`.

API smoke test (server must be running): `cd backend && node test/smoke.js`

## REST API (`/api/v1`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | Public | Register customer (bcrypt; role forced to `customer`) |
| POST | /auth/login | Public | Returns JWT `{id, role}`, expiry 1h |
| GET | /hubs | Public | List hubs (node-cache, `X-Cache: HIT/MISS`) |
| PATCH | /hubs/:id | Agent | Toggle `isOperational`, invalidates cache |
| POST | /parcels | Customer | Book parcel (server-side charge + trackingId) |
| GET | /parcels/my | Customer | Own parcels, newest first, hub populated |
| PATCH | /parcels/:id/cancel | Owner only | Cancel while `booked` (403 if not owner) |
| PATCH | /parcels/:id/status | Agent | Move to the next status only |
| GET | /parcels | Agent | All parcels (used by the Agent Panel) |

Middleware (each in `backend/middleware/`): `requestLogger` (global, `res.on('finish')`), `authGuard`, `authorize(...roles)`, `validateParcel`, `errorHandler` (404 + global handler, JSON `{success:false, message}`, no stack traces). Order in `app.js`: `requestLogger -> cors -> express.json -> routers -> 404 -> error handler`.

### Richardson Maturity Model
**Level 2.** The API uses resource-oriented URLs (`/parcels`, `/hubs`) with proper HTTP verbs (GET/POST/PATCH) and meaningful status codes (200, 201, 400, 401, 403, 404, 409).  
It does not reach Level 3 because responses do not include hypermedia links (HATEOAS) telling clients which actions are available next.

## Task 2 - Lazy loading and bundle size
`AgentPanel` is loaded with `React.lazy` + `Suspense` (fallback "Loading agent tools…") and only for role `agent`; other roles are redirected to `/my-parcels`.

| Build | Main JS bundle (`index-*.js`) | Gzip | Separate chunk |
|---|---|---|---|
| Before lazy loading (AgentPanel imported statically) | 270.54 kB | 85.66 kB | none |
| After lazy loading | 271.12 kB | 86.09 kB | `AgentPanel-*.js` 1.58 kB (0.74 kB gzip) |

Raw build output: `docs/evidence/build-before.txt`, `docs/evidence/build-after.txt`.  
Network log showing the chunk is requested only after opening `/agent`: `docs/evidence/network-lazy-chunk.txt`.

Interpretation: the main bundle does not shrink here (it is ~0.5 kB larger because of `lazy`/`Suspense`) since AgentPanel is only 1.58 kB. The benefit is the mechanism itself: the agent code is now split into its own chunk, so customers never download it, and a larger agent panel would not increase the main bundle.

After the ivory/forest-green UI redesign (shared CSS variables, inline SVG icons, no new dependencies) the production build is: main bundle 283.39 kB (89.32 kB gzip), `AgentPanel-*.js` 6.77 kB (2.17 kB gzip) still emitted as its own lazy chunk. The table above was measured on the earlier UI and is kept as the before/after evidence for lazy loading.

## Task 4 - Database error mapping (examples from the real API)
| Case | Response |
|---|---|
| Mongoose `ValidationError` (register with empty name, bad email) | `400 {"success":false,"message":"Validation failed","errors":["Name is required","Email is not valid"]}` |
| Duplicate key `11000` (email already registered) | `409 {"success":false,"message":"Duplicate value: email already exists"}` |
| `CastError` (`originHubId: "xyz"`) | `400 {"success":false,"message":"Invalid _id: xyz"}` |
| Weight above schema max | `400 ... "errors":["Weight cannot exceed 30 kg"]` |

All 29 end-to-end checks are in `docs/evidence/api-smoke-test.txt` (auth, 401/403, validation, charge rule, status flow, cancel rules, cache invalidation, 404).

## Task 5 - Caching, events and scaling
### (b) Cache response times, `GET /api/v1/hubs`
Measured with `backend/test/measure.js` (3 MISS then 3 HIT; each MISS is forced by an agent `PATCH /hubs/:id`):

| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 8.85 | 6.09 |
| 2 | 4.67 | 2.48 |
| 3 | 5.03 | 3.43 |
| **Average** | **6.18** | **4.00** |

HITs averaged about 35% faster than MISSes because they skip the MongoDB query, although the gap is small here since the collection has only 4 documents and the database is local.

### (c) Event-driven notification
`events/parcelEvents.js` exports one shared `EventEmitter` subclass instance. `POST /parcels` emits `parcel-booked` after saving; `listeners/notificationListener.js` (registered once in `server.js`) simulates a 2 s SMS inside `try/catch`. Log evidence (`docs/evidence/notify-evidence.log`) - the 201 response is logged before `[NOTIFY] done`:

```
[NOTIFY] start 2026-12-08T08:10:22.569Z -> customer@swiftparcel.test | SP17967174225534963 to Surat
[POST] [/api/v1/parcels] [201] [28.0 ms]
[NOTIFY] done  2026-12-08T08:10:24.579Z -> SMS sent for SP17967174225534963
```

### (d) Scaling analysis (3 instances behind a load balancer)
With 3 instances, `node-cache` lives in each process's own memory, so an agent's `PATCH /hubs/:id` clears the cache on one instance only and the other two serve stale hubs for up to 60 s.
An in-process `EventEmitter` only reaches listeners in the same process, so events are not shared between instances and are lost if that instance crashes during the 2 s notification.
Replace node-cache with a shared cache such as Redis (one `hubs:all` key, one `DEL` invalidates it for all instances).
Replace the emitter with a durable message broker such as RabbitMQ or Redis Streams, so a separate worker processes notifications independently of the API instances.
With state held in external shared infrastructure, any instance can serve any request, which is what keeps the backend stateless and horizontally scalable.

## Features checklist
- Login/Register, protected routes (`/book`, `/my-parcels`), role-guarded lazy `/agent`, auth state in Context (persisted in `localStorage`)
- Reusable presentational `ParcelCard` (status pill colour map, EXPRESS tag, Cancel only when `booked`)
- Live "Estimated charge" derived during render (not stored in state)
- Loading / error / empty states, client-side status filter, cancel updates state from the response without re-fetch, 401 -> logout + redirect
- Agent Panel: move parcels forward one step at a time; role-based redirects (agents never land on customer pages)
- Dark glassmorphism UI; status pills: blue booked, yellow in-transit, purple out-for-delivery, green delivered, red cancelled

## Known limitations
- Screenshots for Task 2(b)/(c) (build output, DevTools Network on Slow 3G) must be captured manually; text logs of both are in `docs/evidence/`.
- Cache and events are in-process by design for this exercise (see scaling analysis).
