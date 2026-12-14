# RoomSplit — Roommate Expense Management

Full-stack web application for **RoomSplit**, a roommate expense management system built with Node.js, Express 5, PostgreSQL, and React + Vite + Tailwind CSS.

## Sprint 1 (Completed)
- Modular `backend/` structure (`config`, `controllers`, `middleware`, `models`, `routes`, `scripts`, `tests`, `utils`)
- PostgreSQL auto-initialization (`users`, `rooms`, `room_members`)
- User authentication (`POST /api/auth/register`, `/login`, `/logout`, `GET /api/auth/me`)
- Room management (`POST /api/rooms`, `POST /api/rooms/join`, `GET /api/rooms/my`, `GET /api/rooms/:id`)

## Sprint 2 (Completed)
1. **Backend Middleware (`backend/src/middleware/`)**
   - `authMiddleware.js`: `protect`, `requireRoomMember`, `requireRoomAdmin`
   - `corsMiddleware.js`: CORS support with `credentials: true` for frontend dev server
   - `logger.js`, `notFound.js`, `errorHandler.js`
2. **Frontend Folder Structure (`frontend/`)**
   - React 19 + Vite + Tailwind CSS v4 + React Router
   - `src/components/{auth,landing,layout,ui}`, `src/pages/`, `src/utils/`
3. **Frontend Pages**
   - Landing Page (`/`)
   - Login Page (`/login`)
   - Register Page (`/register`)
   - Terms and Conditions Page (`/terms`)
   - 404 Not Found Page (`*`)

## Sprint 3 (Current)
1. **Connected Authentication Flow**
   - `AuthProvider` (`frontend/src/context/AuthContext.jsx`) managing session state via `/api/auth/me`, `/api/auth/login`, `/api/auth/register`, and `/api/auth/logout`
   - `ProtectedRoute` and `GuestRoute` guards with automatic redirect to `/dashboard` after login and `/login` after registration
   - User `role` persisted in PostgreSQL `users` table and returned in auth responses
2. **Dashboard Page (`/dashboard`)**
   - Displays user name (`full_name`), account role (`role`), and date & time the user was created (`created_at`), plus email
   - Household rooms management (Create Room, Join Room, view joined rooms and members)

## Quick Start
### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
