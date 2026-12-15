# AI-Powered Task & Productivity Management System

A beginner-friendly MERN full-stack task manager with authentication, personal task CRUD, dashboard statistics, filtering, and a documented local mock-AI helper.

## Features
- Register and log in with hashed passwords and JWT authentication.
- Each user can access only their own tasks.
- Create, view, edit, and delete tasks.
- Priority, status, category, deadline, search, filters, and sorting.
- Dashboard counts and completion percentage.
- Mock AI generates a task description and actionable steps.
- Responsive React interface, loading, empty, and error states.

## Tech stack
React + Vite, CSS, Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs.

## Requirements
- Node.js 18 or newer
- npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Setup
1. Extract this project and open the project folder in VS Code.
2. Open a terminal in the project root.
3. Install root helper dependency:
   ```bash
   npm install
   ```
4. Install backend and frontend dependencies:
   ```bash
   npm run install-all
   ```
5. Create `server/.env` by copying `server/.env.example`. Set `MONGO_URI` and replace `JWT_SECRET` with a long random value.
6. (Optional) Create `client/.env` from `client/.env.example`. The default API URL is `http://localhost:5000/api`.
7. Start MongoDB if using a local database.
8. Start both applications from the root:
   ```bash
   npm run dev
   ```
9. Open the Vite URL shown in the terminal, normally http://localhost:5173.

### Run separately
Backend: `cd server` then `npm run dev` (http://localhost:5000).
Frontend: `cd client` then `npm run dev` (http://localhost:5173).

## Environment variables
Backend (`server/.env`):
- `PORT`: Express server port.
- `MONGO_URI`: MongoDB connection string.
- `JWT_SECRET`: secret used to sign JWTs; never commit this value.
- `CLIENT_URL`: frontend origin for CORS.

Frontend (`client/.env`):
- `VITE_API_URL`: backend API base URL.

## API documentation
All protected endpoints require this header:
`Authorization: Bearer <token>`

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/auth/me` | Get current user | Yes |
| GET | `/api/tasks` | List/search/filter/sort own tasks | Yes |
| GET | `/api/tasks/stats` | Dashboard statistics | Yes |
| POST | `/api/tasks` | Create task | Yes |
| PUT | `/api/tasks/:id` | Update own task | Yes |
| DELETE | `/api/tasks/:id` | Delete own task | Yes |
| POST | `/api/ai/generate-plan` | Generate mock-AI description and steps | Yes |
| GET | `/api/health` | API health check | No |

Task fields: `title` (required), `description`, `category`, `priority` (`Low`, `Medium`, `High`), `status` (`Pending`, `In Progress`, `Completed`), `deadline`, `steps` (array of strings).

## Database design
- **User**: name, unique email, bcrypt-hashed password, timestamps.
- **Task**: user reference, title, description, category, priority, status, deadline, steps, timestamps.
- Relationship: one User has many Tasks. Each task stores the owner's MongoDB ObjectId in `user`.

## Architecture and technical decisions
- React components manage UI state and call a small Axios API client.
- Express routes map URLs to controller functions.
- JWT middleware verifies the token and attaches the logged-in user.
- Task queries always include the authenticated user's ID, preventing one user from reading or changing another user's tasks.
- Mongoose schemas define fields and allowed enum values.
- Passwords are hashed with bcryptjs; raw passwords are never stored.
- Mock AI logic is isolated in `server/src/services/mockAiService.js`. It uses simple deterministic templates and is **not a real generative AI model**. This satisfies the assignment's mock-service allowance when no API key is available.

## Git and GitHub submission
Create your own repository and push your own implementation:
```bash
git init
git add .
git commit -m "Initial task productivity app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ai-task-productivity-system.git
git push -u origin main
```
Make additional meaningful commits as you build and test features. Do not upload `.env` files or secrets.

**SyncSaS Technologies GitHub organization:** The official organization URL could not be independently verified during preparation. Confirm the exact URL with the assignment provider and replace this note with their supplied link before submission. Do not guess the organization URL. GitHub user/org search: https://github.com/search?q=SyncSaS+Technologies&type=users

## Screenshots / demo
After running the app, register a test account, add several tasks with different priorities and statuses, test search and filters, generate mock-AI suggestions, and capture screenshots or a short screen recording. Do not use real personal information in demo accounts.

## AI tools and independent implementation statement
This starter implementation was prepared with AI assistance. Before submitting, review and understand every file, run the project, test it, and make your own changes. Only confirm independent implementation if that accurately describes the work you submit. In your final submission, disclose the AI tools used according to the assignment rules.

## Security notes and production improvements
This is a learning/fresher project, not production-hardened software. For production, add rate limiting, stronger schema validation on every update field, refresh-token strategy, CSRF strategy if using cookies, secure deployment settings, automated tests, and a hosted AI provider with server-side key management.

## Forgot-password email setup

The forgot-password screen is included. To send real password-reset links, configure SMTP in `server/.env` (copy the names from `server/.env.example`):

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`
- `SMTP_USER`, `SMTP_PASS`
- `MAIL_FROM` (optional)

For Gmail, use `smtp.gmail.com`, port `587`, `SMTP_SECURE=false`, and a Google App Password (not your regular Gmail password). Keep `.env` private and never commit it. Reset links expire after 15 minutes and can be used once.

Without SMTP credentials, the forgot-password endpoint intentionally reports that email delivery is not configured; the UI still renders, but a real reset email cannot be delivered.

## Install and run

From the project root run:

```bash
npm install
npm install --prefix server
npm install --prefix client
npm run dev
```
