# TMS Development Progress and Roadmap

This note captures the context from the ChatGPT conversations **TMS Design Suggestions** and **TMS Design Suggestions (1)–(8)**, plus a read of the current repository. Use it when continuing development in Codex.

## Project overview

TMS is a task management system with a React/Vite frontend and an Express/Mongoose API. The roles are manager, team lead (`tl`), and employee. The API uses role checks and ownership checks; login uses a JWT in an HttpOnly cookie.

## Teaching and collaboration preferences

- Continue from the existing code and explain the reasoning in manageable steps.
- Keep examples consistent with the project's current patterns and the user's learning level. Avoid introducing several unfamiliar abstractions or advanced techniques at once.
- When the user asks to complete code, focus on completing the requested code rather than turning the answer into an unrelated lesson.
- Use the repository as the source of truth and check actual files before suggesting changes.

## Conversation history, parts 1–8

- **Parts 1–3:** Covered Mongoose schema fields and validation, how React and Express communicate over HTTP, the role of `express.json()` and CORS, modular Express routers, controller logic, and handling Mongoose validation and cast errors.
- **Parts 4–5:** Built task creation and task retrieval/update/deactivation patterns. The intended task views include both project and employee perspectives, with server-side access control. A correction in the discussion established that task creation should use the authenticated TL identity (`req.user.id`) instead of trusting `assignedBy` from the browser.
- **Part 6:** Set up the frontend dashboard shell and role-aware navigation, then manager dashboard and projects/team-lead pages. It discussed using `useEffect` to load data when a page mounts, while API and service modules own request mechanics and endpoint definitions.
- **Part 7:** Started the TL section with a My Projects page and planned the TL Project Details page using a project ID route and `projectService.getProjectById()`.
- **Part 8:** Discussed reading the actual codebase and continuing with repository context.

## Current repository state

### Backend

- Express app mounts auth, users, projects, tasks, and work blog routes under `/api`.
- MongoDB connection is initialized in `server/server.js` using `MONGODB_URI`.
- Models exist for User, Project, Task, and WorkBlog.
- Controllers cover login/session/logout, user management, project management, task operations, and work blog submission/review.
- `authenticateUser` loads the user from the cookie JWT; `authorizeRoles` protects endpoints.
- The backend has role and ownership enforcement in multiple controllers. When extending these APIs, preserve and verify that access control rather than relying only on frontend visibility.

### Frontend

- Auth context checks the current session and exposes login/logout.
- `api.js` handles fetch requests and cookies; services wrap auth, project, and user endpoints.
- Manager dashboard, projects, and team leads pages are present.
- `client/src/pages/tl/Projects.jsx` exists and fetches projects, but **`client/src/App.jsx` currently maps `/tl/projects` to a placeholder heading rather than this component**.
- The manager route pages are connected. TL dashboard and employee dashboard and most TL/employee workflow routes are still placeholder headings.
- Task and work blog services/forms/pages are not yet present in the frontend.

## Roadmap

### Immediate next step: TL project details

1. Wire `client/src/pages/tl/Projects.jsx` into the `/tl/projects` route in `App.jsx`.
2. Add a View action to each project row, navigating to `/tl/projects/:projectId`.
3. Create `client/src/pages/tl/ProjectDetails.jsx` that loads the project with `projectService.getProjectById(projectId)` and shows its description, status, hours, manager, team lead, and dates.
4. Add the nested details route inside the TL protected dashboard layout. Check imports against the existing named exports (`projectService` is a named export in the current repository).

### Then complete the TL workflows

1. TL dashboard overview.
2. Employee listing/management for employees created by the logged-in TL.
3. Task management within an assigned project: list project tasks, assign tasks to employees, edit/update status, and deactivate when appropriate.
4. Work blog review queue with approve/request-correction actions and comments.

### Then complete employee workflows

1. Employee dashboard.
2. Assigned task list/detail and task status updates, limited to the logged-in employee.
3. Work blog creation, history, correction/resubmission, and withdrawal where allowed.

### Finish and review

- Compare manager UI capabilities with existing project/user APIs and add missing actions only where useful (edit project, update status, deactivate, team-lead changes).
- Review route authorization and ownership behavior across all roles.
- Set required local environment values (`MONGODB_URI`, `JWT_SECRET`, and client `VITE_API_URL`) for running the app.

## Known observations from the repository read

- `server/config/db.js` logs `error.messsage`; this looks like a typo for `error.message`.
- `client/src/services/api.js` uses `import.meta.env.VITE_API_URL`; ensure that variable is configured for the client.
- Some controller comments still describe authentication as temporary even though authentication middleware is now in place; treat comments as stale when inconsistent with code.
- Do not accept actor IDs such as `assignedBy` from the client where the actor is already authenticated; derive them from `req.user`.

## Resume point

Start with the immediate next step above: connect the existing TL Projects page, then build and route the TL Project Details page. The full referenced conversation threads 1–8 were read in Codex; this file is the compact handoff summary.
