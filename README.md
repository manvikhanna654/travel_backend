# TripSplit

> A shared travel journal for planning trips, tracking group expenses, voting on activities, discovering places, and settling up fairly.

TripSplit is a scrapbook-inspired group travel planner. It combines trip planning and expense management in one responsive web application so a group can organise the details of a journey without losing the fun of the journey itself.

### Project snapshot

| Item | Value |
|---|---|
| Application type | Full-stack group travel planner |
| Frontend style | Static HTML shell with modular JavaScript and a focused React component |
| Backend style | REST API built with Express |
| Primary database | MongoDB |
| Default API port | `5000` |
| Default frontend port | `5501` |

## Contents

- [What the project does](#what-the-project-does)
- [Feature overview](#feature-overview)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [API routes](#api-routes)
- [Application flow](#application-flow)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Data and authentication](#data-and-authentication)
- [Frontend organisation](#frontend-organisation)
- [Limitations and future improvements](#limitations-and-future-improvements)
- [Viva explanation](#viva-explanation)

## What the project does

TripSplit gives a travelling group one place to:

- Create and manage trips.
- Add travellers, dates, destinations, and budgets.
- Build an itinerary with activity suggestions and voting.
- Record shared expenses and split them between travellers.
- View spending summaries and a Chart.js category chart.
- Upload and view expense receipts.
- Track packing progress.
- Search for cafe ideas and add them to an itinerary day.
- Calculate simplified settlements between travellers.
- Share a trip using a cloud-link workflow when JSONBin configuration is available.

## Feature overview

| Area | What it provides | Main implementation |
|---|---|---|
| Authentication | Sign up, log in, JWT session, log out | Express, MongoDB, bcryptjs, JWT |
| Dashboard | Recent journey cards, empty state, trip creation entry point | HTML, CSS, vanilla JavaScript, React trip-list component |
| Trip planning | Trip metadata, travellers, dates, destination, budget | `js/03-ui-and-trip-creation.js` |
| Expenses | Add, remove, settle, split, categorise, and summarise expenses | `js/05-trip-and-expenses.js` |
| Budget analytics | Total spent, per-person share, budget progress, category chart | Vanilla JavaScript and Chart.js |
| Itinerary | Days, activities, voting, confirmation, deletion | `js/08-itinerary-cafes-packing.js` |
| Cafes | City-based cafe suggestions and itinerary check-in | `js/08-itinerary-cafes-packing.js` |
| Packing | Add, check off, remove, and count packing items | `js/12-packing-renderer.js` |
| Settlements | Balance calculation and reduced payment suggestions | `js/06-debts.js` |
| Weather | Geocoding, forecast, air quality, and weather card | Open-Meteo and `js/02-weather.js` |
| Receipts | Image/PDF upload and protected retrieval | Express and Multer |

## Typical user journey

```mermaid
flowchart TD
    A[Open TripSplit] --> B[Create account or log in]
    B --> C[Create a trip]
    C --> D[Add travellers, dates, budget, and destination]
    D --> E[Open the trip workspace]
    E --> F[Plan itinerary and vote on activities]
    E --> G[Record shared expenses and receipts]
    E --> H[Find cafes and manage packing]
    F --> I[Review confirmed plans]
    G --> J[Calculate balances]
    H --> J
    I --> K[Enjoy the trip]
    J --> L[Settle up with fewer payments]
```

## Architecture

TripSplit uses a static frontend with an Express/MongoDB backend. The frontend has no bundler: the app shell loads HTML partials first, then `app.js` loads the ordered feature scripts from `js/`.

```mermaid
flowchart LR
    User[User in browser]
    Landing[Landing page\nHTML + CSS]
    Shell[index.html\napp-shell.js]
    Partials[HTML feature partials\nhtml/]
    Loader[app.js\nordered script loader]
    Features[js/ feature files]
    React[React 18\nRecent Journeys component]
    API[Express REST API\nserver/]
    Auth[JWT + bcryptjs]
    DB[(MongoDB\ntripsplit database)]
    Weather[Open-Meteo APIs]
    Assets[Unsplash images\nGoogle Fonts\nMaterial Symbols]

    User --> Landing
    User --> Shell
    Shell --> Partials
    Shell --> Loader
    Loader --> Features
    Features --> React
    Features --> API
    Features --> Weather
    Landing --> Assets
    Shell --> Assets
    API --> Auth
    API --> DB
```

### Request and storage flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant F as Frontend JavaScript
    participant E as Express API
    participant M as MongoDB

    B->>F: User submits login or trip action
    F->>E: fetch('/api/...') with JSON and Bearer token
    E->>E: Validate request and authenticate JWT
    E->>M: Read or write User, Trip, or Expense
    M-->>E: Stored document or query result
    E-->>F: JSON response
    F-->>B: Update page and dashboard state
```

## Technology stack

### Frontend

- HTML5 for structure and form controls.
- CSS3 for responsive layouts, scrapbook visuals, animations, print styles, and mobile navigation.
- Vanilla JavaScript for application state, calculations, event handlers, rendering, API calls, and browser storage.
- React 18 and ReactDOM 18 through CDN scripts. React is intentionally limited to the Dashboard's Recent Journeys/trip-list area so the existing application remains stable.
- Chart.js through CDN for the expense-category doughnut chart.
- Google Fonts and Material Symbols for typography and interface icons.

### Backend

- Node.js runtime.
- Express 5 REST API.
- MongoDB database.
- Mongoose ODM for User, Trip, and Expense models.
- JWT for authenticated sessions.
- bcryptjs for password hashing and comparison.
- Multer for receipt uploads.
- CORS for frontend-to-backend requests.
- dotenv for environment configuration.
- Nodemon for development restarts.

### External services and assets

- Open-Meteo geocoding API for destination lookup.
- Open-Meteo forecast API for current weather.
- Open-Meteo air-quality API for AQI data.
- Unsplash-hosted images for destination and cafe visuals.
- JSONBin helper functions exist for optional shared-link cloud sync; they are disabled until a key is configured.

## Project structure

```text
travel/
├── index.html                         # Main authenticated app shell
├── app-shell.js                       # Loads HTML partials in parallel
├── app.js                             # Loads feature JavaScript in order
├── html/                              # HTML feature partials
│   ├── auth.html
│   ├── dashboard.html
│   ├── trip-shell.html
│   ├── expenses.html
│   ├── itinerary.html
│   ├── cafes.html
│   ├── packing.html
│   ├── polls.html
│   ├── debts.html
│   ├── header.html
│   ├── navigation.html
│   └── modals.html
├── js/                                # Ordered frontend feature scripts
│   ├── 01-core.js                     # State, API helper, trip persistence, page switching
│   ├── 02-weather.js                  # Weather and air-quality integration
│   ├── 03-ui-and-trip-creation.js     # Tabs, modals, traveller input, trip creation
│   ├── 04-dashboard.js                # Dashboard cards and recent journeys
│   ├── 05-trip-and-expenses.js        # Trip page, expenses, charts, receipts
│   ├── 06-debts.js                    # Balances and settlement simplification
│   ├── 07-polls.js                    # Poll creation, reactions, and voting
│   ├── 08-itinerary-cafes-packing.js  # Itinerary, cafes, and base packing functions
│   ├── 09-cloud-sync.js               # Optional JSONBin helpers
│   ├── 10-auth.js                     # Auth modal and authenticated requests
│   ├── 11-app-init-and-sharing.js     # Startup, shared links, and guest names
│   ├── 12-packing-renderer.js         # Final scrapbook packing-list renderer
│   └── dashboard-react.js             # React component for the trip-list area
├── styles.css                         # Shared styles and legacy component styles
├── styles/                            # Feature-specific CSS files
├── stage-1/                           # Public landing page and standalone auth screen
├── server/                            # Express backend
│   ├── server.js                      # Server setup and route mounting
│   ├── routes/                        # REST endpoint definitions
│   ├── models/                        # Mongoose schemas
│   ├── middleware/                    # JWT authentication middleware
│   ├── package.json                   # Backend dependencies and scripts
│   └── .env.example                   # Environment variable template
└── README.md                          # Project documentation
```

## API routes

The backend runs at `http://localhost:5000` by default. Routes are mounted in `server/server.js` and implemented in `server/routes/`.

### Health

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| `GET` | `/api/health` | Confirms that the API is available | No |

### Authentication

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| `POST` | `/api/auth/signup` | Creates a user and returns a JWT | No |
| `POST` | `/api/auth/login` | Validates credentials and returns a JWT | No |

### Trips

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| `GET` | `/api/trips` | Lists trips owned by or shared with the user | JWT |
| `POST` | `/api/trips` | Creates or updates a trip document | JWT |
| `GET` | `/api/trips/:tripId` | Retrieves one accessible trip | JWT |
| `DELETE` | `/api/trips/:tripId` | Deletes a trip owned by the user | JWT |

### Expenses

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| `GET` | `/api/expenses/trip/:tripId` | Lists expenses for an accessible trip | JWT |
| `POST` | `/api/expenses/trip/:tripId` | Adds an expense to a trip | JWT |
| `DELETE` | `/api/expenses/:expenseId` | Deletes an accessible expense | JWT |

### Receipts

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| `POST` | `/api/uploads/receipts` | Uploads a JPEG, PNG, WebP, or PDF receipt | JWT |
| `GET` | `/api/uploads/receipts/:filename` | Retrieves a protected receipt file | JWT |

All protected requests use:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Where the routes live in the code

| Responsibility | Source file |
|---|---|
| Route mounting and middleware | `server/server.js` |
| Authentication handlers | `server/routes/auth.routes.js` |
| Trip handlers | `server/routes/trips.routes.js` |
| Expense handlers | `server/routes/expenses.routes.js` |
| Health check | `server/routes/health.routes.js` |
| Receipt upload and retrieval | `server/routes/uploads.routes.js` |
| JWT verification | `server/middleware/auth.middleware.js` |

For example, `server.js` mounts `/api/trips`, while `trips.routes.js` defines `GET /`, `POST /`, `GET /:tripId`, and `DELETE /:tripId`. Together they form the complete `/api/trips` endpoints.

### Useful code locations

| If you want to inspect... | Start here |
|---|---|
| Shared frontend state and API helper | `js/01-core.js` |
| Dashboard trip cards | `js/04-dashboard.js` |
| React dashboard integration | `js/dashboard-react.js` |
| Expense calculations and Chart.js | `js/05-trip-and-expenses.js` |
| Debt simplification | `js/06-debts.js` |
| JWT middleware | `server/middleware/auth.middleware.js` |
| MongoDB schemas | `server/models/` |
| Backend route mounting | `server/server.js` |

## Application flow

```mermaid
stateDiagram-v2
    [*] --> Landing
    Landing --> Auth: Start journal
    Auth --> Dashboard: Successful login/signup
    Dashboard --> NewTrip: Create trip
    NewTrip --> TripWorkspace: Save trip
    Dashboard --> TripWorkspace: Open existing trip
    TripWorkspace --> Expenses
    TripWorkspace --> Itinerary
    TripWorkspace --> Cafes
    TripWorkspace --> Packing
    TripWorkspace --> Polls
    TripWorkspace --> Settlements
    Expenses --> TripWorkspace
    Itinerary --> TripWorkspace
    Cafes --> TripWorkspace
    Packing --> TripWorkspace
    Polls --> TripWorkspace
    Settlements --> TripWorkspace
    TripWorkspace --> Dashboard: Back to journals
    Dashboard --> Landing: Log out
```

## Getting started

### Prerequisites

- Node.js 18 or newer.
- npm.
- MongoDB local instance or MongoDB Atlas connection.
- Python 3, VS Code Live Server, or another static HTTP server for the frontend.

### 1. Clone the repository

```bash
git clone https://github.com/manvikhanna654/travel_backend.git
cd travel_backend
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure the backend

Create `server/.env` from `server/.env.example` and set the MongoDB connection string and JWT secret.

### 4. Start the backend

From the `server` folder:

```bash
npm start
```

The API starts at `http://localhost:5000`.

For development with automatic restarts:

```bash
npm run dev
```

### Useful development commands

Run these from the indicated directory:

| Command | Directory | Purpose |
|---|---|---|
| `npm install` | `server/` | Install backend dependencies |
| `npm start` | `server/` | Start the Express API |
| `npm run dev` | `server/` | Start the API with Nodemon |
| `python -m http.server 5501` | Project root | Serve frontend files over HTTP |

### 5. Start the frontend

Open a second terminal in the project root:

```bash
python -m http.server 5501
```

Open:

```text
http://127.0.0.1:5501/stage-1/index.html
```

The feature partials are loaded with `fetch`, so opening the reorganised app directly with `file://` is not recommended.

### Quick demo checklist

For a short demonstration, use this order:

1. Open the landing page and create or log in to an account.
2. Create a trip with a destination, dates, budget, and travellers.
3. Open the trip workspace and add one expense.
4. Add an itinerary day and activity suggestion.
5. Add a packing item and mark it as packed.
6. Open **Settle Up** to demonstrate balance calculation.

## Environment variables

Create `server/.env` with values similar to:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/tripsplit
JWT_SECRET=replace-with-a-long-random-secret
```

Never commit real database credentials or JWT secrets. The `.env` file should remain local.

## Troubleshooting

### The frontend shows a loading or partial-page error

Run the frontend through an HTTP server. The app shell loads files from `html/` with `fetch`, so `file://` URLs can block those requests.

```bash
python -m http.server 5501
```

### Login or trips cannot reach the backend

Confirm that the API is running on port `5000` and that the frontend points to the same port in `API_BASE`.

```text
http://localhost:5000/api/health
```

### MongoDB connection errors appear in the server terminal

Check `MONGODB_URI` in `server/.env`, confirm that MongoDB is running or that the Atlas cluster is reachable, and restart `npm start`.

### Protected API calls return 401

Log in again so the browser receives a fresh JWT, then check that requests include `Authorization: Bearer <JWT_TOKEN>`.

### Images or weather are unavailable

The app depends on external image and weather services. The core trip interface can still load, but destination images, weather, or AQI values may be unavailable when those services are offline.

## Data and authentication

### Database models

- `User`: name, email, and hashed password.
- `Trip`: owner, members, client trip ID, and the complete trip data object.
- `Expense`: trip, description, amount, category, payer, split participants, and settlement state.

### Data relationships

```text
User 1 ──────── * Trip
User * ──────── * Trip members
Trip 1 ──────── * Expense
Expense * ───── * Traveller split participants
```

The `Trip` model stores the client-side trip document, while the `Expense` model supports protected expense operations and ownership checks through the related trip.

### Authentication flow

1. The user signs up or logs in.
2. The server verifies or creates the user.
3. Passwords are hashed and compared with bcryptjs.
4. The server returns a JWT valid for seven days.
5. The browser stores the token in `localStorage`.
6. Protected frontend requests send the token as a Bearer header.
7. `auth.middleware.js` verifies the token before protected route handlers run.



## Frontend organisation

The frontend intentionally uses ordered classic scripts instead of a bundler:

```mermaid
flowchart TD
    A[app-shell.js] --> B[Load HTML partials]
    B --> C[app.js]
    C --> D[01-core.js]
    D --> E[02-weather.js]
    E --> F[03-ui-and-trip-creation.js]
    F --> G[04-dashboard.js]
    G --> H[05-trip-and-expenses.js]
    H --> I[06-debts.js]
    I --> J[07-polls.js]
    J --> K[08-itinerary-cafes-packing.js]
    K --> L[09-cloud-sync.js]
    L --> M[10-auth.js]
    M --> N[11-app-init-and-sharing.js]
    N --> O[12-packing-renderer.js]

```
## Project Collaboration

This project is developed collaboratively using GitHub.



### Version Control
- Git
- GitHub
- Feature branches and commits

React is used only where it adds value without forcing a risky rewrite:

- React and ReactDOM are loaded from CDN in `index.html`.
- `js/dashboard-react.js` defines the `DashboardTrips` component.
- `js/04-dashboard.js` prepares the existing trip-card markup.
- React mounts the Recent Journeys area while the rest of the application remains compatible with the existing vanilla-JS functions.

### Frontend navigation map

The app keeps the main journey workspace in one page and switches visible sections with JavaScript:

```text
showPage('dashboard')  → Journals / Recent Journeys
showPage('trip')       → Current trip workspace

switchTab('expenses')  → Expenses and budget
switchTab('itinerary') → Itinerary and activities
switchTab('cafes')     → Cafe suggestions
switchTab('packing')   → Packing checklist
switchTab('polls')     → Activity polls
switchTab('debts')     → Settlement calculations
```

## Limitations and future improvements

- Currency handling should become configurable instead of being fixed in the interface.
- Cafe data is currently curated/fallback data; a production cafe provider should be called through the backend so API credentials are not exposed.
- Receipt files are stored locally by the backend and would benefit from object storage in production.
- The application can be migrated gradually to a full React build if the number of interactive components grows.
- Trip collaboration, notifications, and real-time updates are future opportunities.
- Automated unit, integration, and end-to-end tests should be added before production deployment.
- A production deployment should serve the frontend and API over HTTPS with secure cookie or token-storage practices.

### Production readiness checklist

- [ ] Use a strong production `JWT_SECRET`.
- [ ] Keep `.env` and database credentials out of version control.
- [ ] Move receipt storage to durable object storage.
- [ ] Put the frontend and API behind HTTPS.
- [ ] Restrict CORS to the deployed frontend origin.
- [ ] Add automated API and browser tests.
- [ ] Add logging and monitoring for failed requests.
- [ ] Configure backups for MongoDB.

## Viva explanation

> TripSplit is a full-stack group travel planning application. The frontend uses HTML5, CSS3, vanilla JavaScript, and a small React component for the Dashboard's Recent Journeys section. The backend is a Node.js and Express REST API. MongoDB stores users, trips, and expenses through Mongoose. JWT authenticates protected requests, bcryptjs hashes passwords, and Multer handles receipt uploads. The application is modularised into HTML partials, ordered JavaScript feature files, CSS feature files, backend routes, models, and middleware.

### Likely viva questions

| Question | Short answer |
|---|---|
| Why use Express? | It provides a lightweight structure for REST endpoints and middleware. |
| Why use MongoDB? | Trip data has nested, evolving sections such as itinerary, polls, cafes, and packing items. |
| How are passwords protected? | bcryptjs hashes passwords before storage and compares hashes during login. |
| How are protected routes secured? | A JWT is sent in the Bearer header and verified by authentication middleware. |
| Why is React only used in one area? | It demonstrates component-based rendering while avoiding a risky rewrite of the stable vanilla-JS modules. |
| Why is a local server required? | The app shell loads HTML partials with `fetch`, which browsers restrict for `file://` pages. |
| How are group debts simplified? | Traveller balances are calculated and matched into a reduced set of payments. |

### Contribution workflow

1. Create a feature branch from `main`.
2. Keep frontend, backend, and documentation changes focused.
3. Run the application locally and verify the affected flow.
4. Check JavaScript syntax and review the diff.
5. Commit with a short, descriptive message.
6. Open a pull request with screenshots for visible UI changes.

## License

No license has been declared yet. Add a `LICENSE` file before distributing the project publicly.
