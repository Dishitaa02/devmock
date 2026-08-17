# DevMock — A Developer API Mocking Platform

MERN + Firebase Auth capstone project. Lets a developer design a custom JSON
response for a route (e.g. `/api/users`), and get back a **live URL** that
returns that exact JSON — so a frontend team can build against a "real" API
before the backend exists.

---

## 1. How it works (read this first — you'll need to explain it)

```
┌─────────────┐        ┌────────────────────┐        ┌─────────────┐
│   React     │ 1. Sign│  Firebase Auth      │        │             │
│  Dashboard  │───────▶│  (email/password)   │        │             │
│             │        └────────────────────┘        │             │
│             │  2. ID token attached to every request│             │
│             │───────────────────────────────────────▶│  Express   │
│             │  3. Create endpoint (path + JSON body) │  Backend   │
│             │◀────────────────────────────────────────│           │
└─────────────┘                                         │           │
                                                          │  MongoDB │
┌─────────────┐        4. GET /mock/<uid>/api/users      │ (stores  │
│ Any frontend│───────────────────────────────────────▶ │ endpoint │
│ or Postman  │◀─────────────── returns stored JSON ──── │ docs)    │
└─────────────┘                                          └─────────────┘
```

**The core feature** is the wildcard route in `backend/routes/mockRoutes.js`:

```js
router.all('/:userId/*', async (req, res) => { ... })
```

Any request to `/mock/<userId>/<anything>` is caught here. Express captures
everything after `/mock/<userId>/` into `req.params[0]`. The backend
normalizes that into a path string (e.g. `/api/users`), looks up a MongoDB
document matching `{ userId, endpointPath, method }`, and returns its stored
`jsonPayload` as a real JSON HTTP response — with the status code the
developer configured. `router.all` (not `router.get`) means it works for
GET, POST, PUT, DELETE, PATCH too, so you can mock more than just reads.

Two separate route groups on the backend:
- `/api/endpoints` — **protected** by Firebase (`authMiddleware.js` verifies
  the ID token). This is the CRUD API the React dashboard uses to manage a
  user's mocks.
- `/mock/:userId/*` — **public**. This is what makes it "a real API
  response" — anyone with the URL (e.g. a teammate's frontend app) can fetch
  it without logging in, same as a real backend would work.

Firebase only handles **authentication** (who is this developer?). MongoDB
is the **application database** (what mocks did they create?). This
separation — Firebase Auth + your own Express/Mongo backend for everything
else — is the standard pattern and worth mentioning if asked why both exist.

---

## 2. Project structure

```
devmock/
├── backend/
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── firebaseAdmin.js    # Firebase Admin SDK init (verifies tokens)
│   ├── middleware/
│   │   └── authMiddleware.js   # Checks Authorization: Bearer <token>
│   ├── models/
│   │   └── Endpoint.js         # userId, endpointPath, method, statusCode, jsonPayload
│   ├── routes/
│   │   ├── endpointRoutes.js   # CRUD API for managing endpoints (protected)
│   │   └── mockRoutes.js       # THE dynamic wildcard mock server (public)
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/axiosConfig.js       # axios instance that attaches Firebase token
    │   ├── context/AuthContext.jsx  # login/signup/logout + current user
    │   ├── components/              # Navbar, EndpointForm, EndpointList, ProtectedRoute
    │   ├── pages/                   # Login, Signup, Dashboard
    │   ├── firebase.js              # Firebase client SDK config
    │   ├── App.jsx                  # Routes
    │   └── main.jsx
    ├── .env.example
    ├── package.json
    └── vite.config.js
```

---

## 3. Setup — do this tonight

### 3.1 Create a free MongoDB Atlas cluster
1. https://www.mongodb.com/cloud/atlas/register → free M0 cluster.
2. Database Access → add a user with a username/password.
3. Network Access → Add IP Address → **Allow access from anywhere** (`0.0.0.0/0`) — fine for a student project.
4. Cluster → Connect → Drivers → copy the connection string.

### 3.2 Create a Firebase project
1. https://console.firebase.google.com → Add project.
2. Build → Authentication → Get started → enable **Email/Password** sign-in method.
3. Project settings (gear icon) → General → scroll to "Your apps" → click the
   `</>` (web) icon → register an app → copy the `firebaseConfig` object.
   Paste those values into `frontend/src/firebase.js`.
4. Project settings → **Service accounts** tab → Generate new private key →
   downloads a JSON file. Open it and copy `project_id`, `client_email`, and
   `private_key` into `backend/.env` (see below).

### 3.3 Backend
```bash
cd backend
npm install
cp .env.example .env
# edit .env: paste your MONGO_URI and Firebase service account values
npm run dev
```
Should print `MongoDB connected: ...` and `DevMock server running on port 5000`.

### 3.4 Frontend
```bash
cd frontend
npm install
cp .env.example .env
# edit frontend/src/firebase.js with your Firebase web config (step 3.2.3)
npm run dev
```
Open http://localhost:5173, sign up with any email/password, and use the dashboard.

### 3.5 Try it end-to-end
1. Sign up in the app.
2. Create an endpoint: path `/api/users`, method `GET`, body:
   ```json
   [{ "id": 1, "name": "Ada Lovelace" }, { "id": 2, "name": "Alan Turing" }]
   ```
3. Click "copy url" and open it in a new browser tab, or:
   ```bash
   curl http://localhost:5000/mock/<your-uid>/api/users
   ```
   You'll get that exact JSON back as a real HTTP response — that's the
   whole platform working.

---

## 4. What to say if asked "why did you build it this way"

- **Why a wildcard route instead of one route per mock?** Endpoints are
  created dynamically by users at runtime — you can't hardcode a route for
  every possible path in advance. A single wildcard route + a database
  lookup is the standard way to serve arbitrary, user-defined routes (it's
  how tools like Mockoon/json-server work conceptually).
- **Why normalize the path?** So `/api/users`, `api/users`, and
  `/api/users/` are all treated as the same endpoint — avoids duplicate/near-
  duplicate entries and lookup misses caused by trailing slashes.
- **Why store `jsonPayload` as `Mixed` in Mongoose?** The payload's shape is
  entirely user-defined (could be an object, array, nested structure), so it
  can't be locked to a fixed schema — `Mixed` lets MongoDB store it as real
  JSON rather than an escaped string, which is also why it comes back out as
  proper JSON, not a quoted string.
- **Why is `/mock/*` not behind Firebase auth?** Because the point of the
  live URL is that *any* frontend app (which has no Firebase login of its
  own) can call it, exactly like a real API. Auth only guards the dashboard
  actions (create/edit/delete), not the mock responses themselves.
- **What would you add with more time?** Per-endpoint request logs, rate
  limiting, response delay simulation (to test loading states), and
  API-key-based access instead of embedding the raw `userId` in the URL.

---

## 5. Common pitfalls
- **CORS errors**: backend already has `app.use(cors())` — if you still see
  errors, double check `VITE_API_BASE_URL` in `frontend/.env` matches where
  the backend is actually running.
- **401 Unauthorized on dashboard calls**: usually a stale/missing Firebase
  config in `frontend/src/firebase.js`, or the backend `.env` service
  account values don't match the same Firebase project as the frontend.
- **`FIREBASE_PRIVATE_KEY` errors on server start**: make sure it's wrapped
  in quotes in `.env` with `\n` literals, exactly as it appears in the
  downloaded JSON — `firebaseAdmin.js` converts `\n` to real newlines.
