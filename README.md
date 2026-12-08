# MediSlot - Clinic Appointment Booking (ITUE301 Set B)

## Setup
### MongoDB
Install MongoDB locally (or use Atlas) and put the URI in `backend/.env`.

### Backend
```
cd backend
cp .env.example .env     # edit values
npm install
npm run seed             # seeds 3 doctors + doctor login (doctor@medislot.com / Doctor@123)
npm start                # or: node server.js
```
### Frontend
```
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Login
Choose **Patient** or **Doctor** on the login form. The selected account type must match the account. Patient accounts are created through registration; the seeded doctor account is `doctor@medislot.com` / `Doctor@123`. The doctor panel displays all clinic appointments to doctor accounts.

## Richardson Maturity Model
Level 2. The API uses resource URLs for doctors and appointments with appropriate HTTP verbs and status codes (201, 400, 401, 403, 404, and 409).
It is not Level 3 because responses do not include hypermedia/HATEOAS links for available actions.

## Bundle size (npm run build)
| Version | Main JS bundle size |
|---|---|
| Before lazy loading | 175.81 kB |
| After lazy loading  | 173.39 kB main + 2.42 kB lazy Doctor Panel chunk |

## Cache timing (GET /api/v1/doctors, local measurement)
| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 150.59 | 38.63 |
| 2 | 54.01 | 20.27 |
| 3 | 42.55 | 16.99 |
| Average | 82.38 | 25.30 |

Interpretation: HIT is faster because the doctor data is served from in-memory cache without querying MongoDB; timings were measured locally and may vary by machine and database state.

## Scaling analysis (3 instances)
Run the Node.js instances behind a load balancer using sticky-free, stateless HTTP traffic.
MongoDB remains the shared source of truth, while in-process doctor caching is instance-local and must be invalidated consistently.
Share reminders through a Redis-backed queue or another external event broker instead of relying on each instance's local EventEmitter.
Use MongoDB unique indexes for slot conflicts and Redis/distributed sessions or JWT verification to keep authentication consistent across instances.
