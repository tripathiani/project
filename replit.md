# NEXFIT — Elite Fitness Platform

## Project Overview
A full-stack fitness management web application with a futuristic dark UI (navy/cyan/violet theme). Features BMI tracking, workout plans, subscription management, and user authentication.

## Tech Stack
- **Frontend:** Vanilla HTML/CSS/JS (no framework)
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas via Mongoose
- **Auth:** JWT tokens in HTTP-only cookies
- **Fonts:** Orbitron + Rajdhani (Google Fonts)

## Project Structure
```
/
├── server.js              # Express entry point (port 5000)
├── package.json
├── public/                # Static frontend files served by Express
│   ├── index.html         # Home page
│   ├── login.html         # Login page (wired to /api/auth/login)
│   ├── signup.html        # Signup page (wired to /api/auth/register)
│   ├── bmi.html           # BMI calculator
│   ├── workout.html       # Workout plans
│   ├── subscription.html  # Subscription plans
│   └── js/
│       └── nexfit.js      # Shared frontend utility (auth state, nav)
├── backend/
│   ├── config/
│   │   └── db.js          # MongoDB connection
│   ├── middleware/
│   │   └── auth.js        # JWT protect + premiumOnly middleware
│   ├── models/
│   │   ├── User.js        # User model (auth, subscription, profile)
│   │   ├── BmiRecord.js   # BMI history per user
│   │   └── WorkoutProgress.js  # Workout tracking
│   └── routes/
│       ├── auth.js        # POST /register, /login, /logout, GET /me
│       ├── bmi.js         # POST /save, GET /history, DELETE /:id
│       ├── workout.js     # POST /start, /complete, GET /my-progress
│       ├── subscription.js # POST /select, /cancel, GET /status
│       └── dashboard.js   # GET /stats
└── attached_assets/       # Original HTML design files (source)
```

## API Endpoints
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Login → sets cookie |
| POST | /api/auth/logout | No | Clear cookie |
| GET | /api/auth/me | Yes | Get current user |
| POST | /api/bmi/save | Yes | Save BMI record |
| GET | /api/bmi/history | Yes | Get last 20 BMI records |
| DELETE | /api/bmi/:id | Yes | Delete BMI record |
| POST | /api/workout/start | Yes | Start a workout |
| POST | /api/workout/complete | Yes | Mark workout complete |
| GET | /api/workout/my-progress | Yes | Get all user progress |
| POST | /api/subscription/select | Yes | Activate plan |
| POST | /api/subscription/cancel | Yes | Cancel plan |
| GET | /api/subscription/status | Yes | Get subscription status |
| GET | /api/dashboard/stats | Yes | Aggregate user stats |

## Environment Variables (Secrets)
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Secret key for JWT signing

## Auth Flow
1. User registers/logs in → server sets `nexfit_token` HTTP-only cookie + returns user JSON
2. Frontend stores user in `localStorage` for UI state
3. Protected API routes verify cookie with `protect` middleware
4. Premium routes also check `subscription.active` via `premiumOnly` middleware

## Pages Live
- `/dashboard.html` — Auth-protected user dashboard (streak, charts, calendar, achievements — all real data)
- `/contact.html` — Contact form (saved to MongoDB, real ticket numbers)
- `/nutrition.html` — 3-step diet plan questionnaire (client-side generation)

## Pages to Add (Future)
- `/profile.html` — Edit profile / fitness goals
- `/forgot-password.html` — Password reset flow
