# Task Manager

A small task manager with a Spring Boot API and a React UI. Each user registers, logs in, and manages their own tasks. A task has a title, description, priority, due date, and status.

## Setup

You need Docker and PostgreSQL running on the host at `localhost:5432`.

### Database

Create an empty database named `task_manager`. Hibernate creates the tables on startup.

```bash
psql -d postgres -c "CREATE DATABASE task_manager;"
```

If `createdb` is on your path, this does the same thing:

```bash
createdb task_manager
```

### Docker

The image builds the API and the UI and starts both from `/task_manager`. The API listens on port 5001 and the UI on port 5173. PostgreSQL stays on the host. The container reaches it at `host.docker.internal:5432`. Pass the PostgreSQL role and password that can use `task_manager`.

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

## Backend

The API lives in `demo/` under `com.task_manager.demo`. Requests move through a controller, a service, and a Spring Data repository. Entities stay inside the service. Controllers accept and return DTOs, and hand-written mappers convert between the two.

### Auth

Passwords are stored with BCrypt. Login creates an HTTP session and the browser keeps a `JSESSIONID` cookie. CORS allows `http://localhost:5173` with credentials. CSRF is disabled because the cookie is only sent to that origin.

| Method | Path | Auth | Result |
| --- | --- | --- | --- |
| POST | `/auth/register` | public | 201, user is not logged in |
| POST | `/auth/login` | public | 200 and a session |
| POST | `/auth/logout` | session | 204, cookie cleared |
| GET | `/auth/me` | optional | current user, or an empty 200 when anonymous |

### Tasks

Every task query is limited to the logged-in user. Reading, updating, or deleting another user's task returns 403. A missing task returns 404.

| Method | Path | Result |
| --- | --- | --- |
| GET | `/tasks/all` | the current user's tasks, one page |
| GET | `/tasks/search` | the same list, filtered |
| GET | `/tasks/id/{id}` | one task |
| POST | `/tasks` | 201 and the created task |
| PUT | `/tasks/update/{id}` | the updated task |
| DELETE | `/tasks/delete/{id}` | 204 |

List and search accept `page`, `size`, and `sort`. The default page size is 10, sorted by `id` descending. The response is `{ content, page }`.

Search filters are optional: `title`, `description`, and `status`. Blank text filters are ignored. Title and description match as case-insensitive contains. Status must be `TO_DO`, `IN_PROGRESS`, or `DONE`. Priority is `LOW`, `MEDIUM`, `HIGH`, or `URGENT`. A new task with no status or priority defaults to `TO_DO` and `MEDIUM`. Due date is optional.

Title and description are required. Validation failures return 400 with the field messages joined together. Other failures return problem details: 401 for a bad login, 409 for a duplicate username, and 500 for an unexpected error.

`createdAt` and `modifiedAt` are set by JPA auditing. The update path flushes before building the response so `modifiedAt` is current.

## Frontend

The UI is in `frontend/`. It is a Vite React app using TanStack Router, TanStack Query, and Axios.

`/` is the login and register page. A logged-in user is sent to `/home`. `/home` and `/tasks` require a session. The nav shows the username and logs out by clearing the session and the query cache.

Home shows a create form and the latest tasks from the first page. The tasks page loads the full first page, then filters only after the search form is submitted. Search can use title, description, status, or any combination. Clearing the form loads the unfiltered list again. Edit and delete are on the tasks page. The edit form loads that task by id.

An empty due date is sent as `null`, because the date input emits an empty string and the API expects a date or nothing.

The client cache key is `['tasks']`. A search uses `['tasks', filters]`. Creating, updating, or deleting a task invalidates `['tasks']`, which refreshes both the home list and the tasks page.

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
- Cursor for the larger checks and debugging. Pagination, whether the backend needed a cache, and the search filter. In v2 I also used it while reloading the frontend and working through the errors that came up.
