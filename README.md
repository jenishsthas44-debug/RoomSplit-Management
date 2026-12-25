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

## Sprint 3 (Completed)
1. **Connected Authentication Flow**
   - `AuthProvider` (`frontend/src/context/AuthContext.jsx`) managing session state via `/api/auth/me`, `/api/auth/login`, `/api/auth/register`, and `/api/auth/logout`
   - `ProtectedRoute` and `GuestRoute` guards with automatic redirect to `/dashboard` after login and `/login` after registration
   - User `role` persisted in PostgreSQL `users` table and returned in auth responses
2. **Dashboard Page (`/dashboard`)**
   - Displays user name (`full_name`), account role (`role`), and date & time the user was created (`created_at`), plus email
   - Household rooms management (Create Room, Join Room, view joined rooms and members)

## Sprint 4 (Completed)
1. **Complete Frontend Pages**
   - Protected pages: `/dashboard`, `/expenses`, `/expenses/new`, `/balances`, `/settlements`, `/reports`, `/reminders`
   - Public pages: `/`, `/login`, `/register`, `/terms`, `*`
2. **Strengthened Auth & Expense Validation**
   - Frontend & backend validation for full name, email format, password letter+number requirement, confirm password, and expense inputs
3. **Expense CRUD (`backend/src/routes/expenseRoutes.js`)**
   - `POST /api/expenses`, `GET /api/expenses`, `GET /api/expenses/:id`, `PUT /api/expenses/:id`, `DELETE /api/expenses/:id`
4. **Role-Based Access Control (RBAC)**
   - Roommates (`member`) can create and retrieve expenses in rooms they belong to
   - Room Admins (`admin`) can create, retrieve, update, and delete expenses

## Sprint 5 (Current)
1. **Expanded Frontend Pages & Custom Editorial Design**
   - Dedicated workspace shell (`AppShell` + responsive `Sidebar`) filling large screens cleanly (`max-w-[1600px]` fluid container)
   - New pages: `/rooms` (Rooms & Members management) and `/profile` (Profile & Picture management), plus live data on `/balances`, `/settlements`, `/reports`, and `/reminders`
   - Custom visual assets in `frontend/src/assets/images/` (`hero-flat.jpg`, `auth-flat.jpg`, `household-banner.jpg`)
2. **User & Admin CRUDs**
   - **Settlements CRUD** (`/api/settlements`): User & Admin create/retrieve/update/delete settlements with payment proof upload
   - **Bill Reminders CRUD** (`/api/reminders`): Admin create/update/delete reminders; roommates retrieve due dates
   - **Rooms & Members CRUD** (`/api/rooms`): Create, Join, Rename room, Update member role, Leave/Remove member, Delete room, and live `/api/rooms/:id/balances`
   - **Profile CRUD** (`/api/auth/profile`): Update name and profile picture
3. **Mandatory User Profile Picture / Optional Admin Picture + File Uploads**
   - Multer upload middleware (`backend/src/middleware/uploadMiddleware.js`) storing profile photos (`/uploads/profiles`) and bill receipts/proofs (`/uploads/receipts`)
   - Users (`roommate`) must upload a profile picture at registration and retain one; `admin` accounts have profile picture optional
4. **Postman Collection**
   - `backend/postman/RoomSplit_Sprint5.postman_collection.json` covering all Sprint 5 APIs, file uploads, validation checks, and RBAC assertions
5. **Clean Folder Structure**
   - `frontend/src/services/` (`api.js`, `authService.js`, `roomService.js`, `expenseService.js`, `settlementService.js`, `reminderService.js`)
   - `backend/src/` separated into `config`, `controllers`, `middleware`, `models`, `routes`, `scripts`, `tests`, `utils`, and `uploads/`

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
