# Government Solar Scheme Awareness and Monitoring Application

A full-stack civic & agricultural web application designed to help farmers and rural residents understand Central and State government solar subsidy schemes, submit online applications with document uploads, track verification across 6 stages, receive alerts, and monitor solar installation energy generation.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Recharts, Lucide React, jsPDF
- **Backend:** Node.js, Express.js, JWT Authentication (`jsonwebtoken`), Password Hashing (`bcryptjs`), Multipart File Uploads (`multer`), Helmet & CORS
- **Database:** MongoDB with Mongoose ODM (10+ structured collections)

---

## Folder Structure

```text
csp/
├── package.json
├── README.md
├── backend/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── uploads/                       # Uploaded farmer documents (PDF/JPG/PNG)
│   └── src/
│       ├── config/db.js               # MongoDB connection
│       ├── controllers/               # Auth, Schemes, Applications, Monitoring, Admin, Contact
│       ├── middleware/                # JWT auth + Multer file upload
│       ├── models/                    # 10+ Mongoose collections
│       ├── routes/                    # Express REST API routes
│       ├── seed/seedData.js           # Demo farmers, admin, schemes, apps & monitoring data
│       ├── utils/security.js          # Aadhaar masking/hashing & reference ID generator
│       └── server.js                  # Express entrypoint
└── frontend/
    ├── .env
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js
    ├── public/images/                 # Solar agriculture SVG illustrations
    └── src/
        ├── components/                # Navbar, Footer, DashboardLayout, ProgressTracker, Modals
        ├── context/AuthContext.jsx    # Session & notification badge state
        ├── pages/                     # Home, About, Schemes, Awareness, Apply, Track, Dashboards
        ├── services/api.js            # Axios client with JWT interceptor
        └── utils/pdfReceipt.js        # PDF acknowledgement receipt generator
```

---

## Prerequisites

1. **Node.js** (v18+ or v20+/v24+) and **npm**
2. **MongoDB** (v6+ / v9.0 installed locally or MongoDB Atlas connection URI)

---

## Setup & Installation

### 1. Install Dependencies

From the project root:

```bash
npm run install:all
```

Or separately:

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment Variables

- `backend/.env` (pre-configured for local development from `backend/.env.example`):
  ```env
  PORT=5000
  MONGODB_URI=mongodb://127.0.0.1:27017/solar_scheme_db
  JWT_SECRET=solar_scheme_dev_secret_key_2026_secure
  JWT_EXPIRES_IN=7d
  CLIENT_URL=http://localhost:5173
  UPLOAD_DIR=uploads
  AUTO_SEED=true
  ```
- `frontend/.env` (from `frontend/.env.example`):
  ```env
  VITE_API_URL=http://localhost:5000/api
  ```

### 3. Start MongoDB

Ensure MongoDB is running on `127.0.0.1:27017` (or update `MONGODB_URI` in `backend/.env`).
If starting `mongod` manually on Windows:
```powershell
mkdir C:\data\db -Force
& "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --dbpath C:\data\db
```

### 4. Seed Sample Data (Optional — Auto-seeds on First Start)

The backend automatically seeds demo accounts, government schemes, sample applications, notifications, and simulated monitoring records on startup if the database is empty. You can also reset/re-seed manually anytime:

```bash
npm run seed
```

### 5. Run the Application

Run **both** the Backend API (`http://localhost:5000`) and Frontend App (`http://localhost:5173`) together from one terminal:

```bash
npm run dev
```

Or open two separate terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:backend
```

**Terminal 2 — Frontend App (`http://localhost:5173`):**
```bash
npm run dev:frontend
```

---

## Demo Accounts for Testing

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Farmer (Demo 1)** | `ramesh.patel@demo.gov.in` | `Farmer@123` | Has 1 active 5 HP solar pump (`SOLAR-2026-104281`) + 1 rooftop app (`SOLAR-2026-209415`) |
| **Farmer (Demo 2)** | `lakshmi.devi@demo.gov.in` | `Farmer@123` | Has 1 application under Document Verification (`SOLAR-2026-318502`) |
| **Nodal Admin** | `admin@solarportal.gov.in` | `Admin@123` | Login via `/admin/login` to verify docs, approve/reject, schedule installs & send alerts |

---

## Notes on Government Data & Simulated Telemetry

- **Government Schemes:** PM-KUSUM and PM Surya Ghar: Muft Bijli Yojana subsidy structures follow published Ministry of New & Renewable Energy (MNRE) norms, with direct links to `pmkusum.mnre.gov.in`, `pmsuryaghar.gov.in`, and `mnre.gov.in`. State-level top-ups vary by State Nodal Agency.
- **Solar Monitoring:** Energy generation charts (`kWh`, estimated savings) use clearly labelled **Simulated IoT Prototype Data** stored in MongoDB. The backend includes `POST /api/monitoring/ingest` and `iotDeviceId` fields ready for future physical solar inverter/IoT sensor integration.
