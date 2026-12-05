# Task Manager

A small task manager with a Spring Boot API and a React UI. Each user registers, logs in, and manages their own tasks. A task has a title, description, priority, due date, and status.

## Setup

You need Docker and PostgreSQL running on the host at `localhost:5432`.

### Database

PostgreSQL stays on the host. When the container starts, `db/create-database.sql` creates `task_manager` if it is missing. Hibernate creates the tables after that. The PostgreSQL role you pass in must be allowed to create a database.

### Docker

The image builds the API and the UI and starts both from `/task_manager`. The API listens on port 5001 and the UI on port 5173. The container reaches PostgreSQL at `host.docker.internal:5432`. Pass the role and password for that server.

```bash
docker build -t task-manager .
docker run --rm -p 5173:5173 -p 5001:5001 \
  -e DB_USERNAME=your_postgres_user \
  -e DB_PASSWORD='your_postgres_password' \
  task-manager
```

Open `http://localhost:5173`. Register an account, then log in. Register does not start a session.

### Tests

From `demo/`, the service tests mock the database, so PostgreSQL does not need to be running.

```bash
cd demo
./mvnw test
```

## APIs

Session cookie on port 5001. Task calls are limited to the logged-in user. Another user's task is 403. A missing task is 404.

```
POST   /auth/register          public, 201, does not log you in
POST   /auth/login             public, 200, starts the session
POST   /auth/logout            204, clears the cookie
GET    /auth/me                current user, or empty when logged out

GET    /tasks/all              your tasks, one page
GET    /tasks/search           same list, optional title, description, status
GET    /tasks/id/{id}          one task
POST   /tasks                  201, create
PUT    /tasks/update/{id}      update
DELETE /tasks/delete/{id}      204
```

List and search take `page`, `size`, and `sort`. Default is 10, newest `id` first, as `{ content, page }`. Status is `TO_DO`, `IN_PROGRESS`, or `DONE`. Priority on the form is `LOW`, `MEDIUM`, or `HIGH`. A new task with neither set becomes `TO_DO` and `MEDIUM`.

`GET /actuator/health` is public. Micrometer records HTTP timings, and `GET /actuator/metrics` and `GET /actuator/prometheus` require a logged-in session.

## Pages

```
/        register and log in. Already logged in goes to /home
/home    create form and the 5 latest tasks from the first page. Needs a session
/tasks   10 tasks at a time, with previous and next. Search, edit, delete. Needs a session
```

Search runs only after the form is submitted. Clear loads the full list again, back on page 1.

## Flow

```
browser :5173
    |  cookie, axios
    v
api :5001
    |  controller -> service -> repository
    v
postgres task_manager
```

## Design decisions

I split the work into v1 and v2. v1 was a basic CRUD API, and I tried to have Thymeleaf serve a React template so there was a simple page for the tasks. v2 was about taking the app to a completion level: a UI that actually used those APIs, login, and fixing the backend when the UI showed that something was off.

### Level 1 - design decisions

Backend was basic CRUD. Frontend was Thymeleaf plus React.

This was the v1 plan. What shipped is `/home` and `/tasks`.

- `/homepage` shows the most recently created tasks, page size 10, plus a create-task form.
- `/all` shows a table of all tasks, also page size 10.
- `/all` can edit a task. Editing opens the create form with the fields filled in. Save sends you back to `/all` with the updated task in the table.
- `/all` can delete a task.
- Auth should let someone register, log in, and then use the task operations.

Thymeleaf serving the React template did not work. The template was never found. The browser would not render `index.html`, and it would not throw an error either. The home controller GET just returned `/index`, which is how that page was supposed to be served.

I also started security in v1, and that could have waited. It did not totally work until v2, and pulling it forward made the later design harder.

Pagination also was over-engineered, at first. I returned a page from every controller and service method. That was fine for the task list, but not for one task, a create, or a delete. I changed that in v2 so only the list endpoints are paged.

### Level 2 - design decisions

v2 was about finishing the app. The UI had to call the APIs correctly, and I changed the backend when a UX decision meant the API was wrong.

The backend was fairly simple, so I wanted the frontend to be straightforward too. Minimal pages, quick access to the task data, protected by the logged-in user, and full CRUD on the task API.

Security stayed basic: the HTTP methods I actually use, CORS, and tasks tied to the user who created them. The service checks that the current user is the one doing the operation. Register was new here. Username was fine for now. Email would have been a little over-engineered. I went with a session cookie instead of a token. Gemini recommended that, and it fit one browser app on one origin.

Search was the hardest part. I had never built a filter on the backend or the frontend, so I needed help with it. Blank filters were passed through as null specifications, and combining those failed with "Other specification must not be null". The tasks page was also searching before a filter was submitted, so it just sat on Loading. Blank filters are ignored now, and the page only filters after the search form is submitted.

An empty due date was another one. The date input sends `""`, and the API cannot parse that as a date, so the form sends `null`. `modifiedAt` had a similar problem where the response was wrong. After an update it still matched `createdAt`, because the response was built before the auditing listener flushed. The update flushes first now. The request does not include those timestamp fields, so the mapper does not set them.

UI work is not my forte, so getting the pages set up was tedious. I used TanStack because Gemini recommended it. I had never used it, which slowed the React work down, but it made the pages and the API calls way simpler. I still hit render and compile errors from missing TanStack pieces and from Tailwind. Splitting the screens into components made that easier to deal with. The backend simplified at the same time. I realized I did not need a page back from every controller, and that change went through the service and DAO too. Only the lists stay paged.

### AI Usage

- ChatGPT, in the browser, free, no account. Quick questions. In v1 that was stuff like do I need CORS on the main app class, can an enum be a DTO field, how do I return a Thymeleaf view, and which database fields go in `application.properties`. In v2 I used it for frontend errors and basic class names, so I was not looking up how to display a task card.
- Gemini, in the browser, free plan. Longer snippets. That was the first `index.html` and the security flow, including the files that go with it. It also recommended session login over tokens, and TanStack for the UI.
- Cursor for the larger checks and debugging. Pagination, whether the backend needed a cache, and the search filter. In v2 I also used it while reloading the frontend and working through the errors that came up. Cursor also drafted part of this README, mainly the setup, API list, pages, and flow, and wrote `db/create-database.sql` so the container creates the database on startup. The design decisions are mine.
