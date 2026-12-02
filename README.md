# Task Manager

A small task manager with a Spring Boot API and a React UI. Each user registers, logs in, and manages their own tasks. A task has a title, description, priority, due date, and status.

## Setup

You need Java 21, Node.js 22, and PostgreSQL. Docker is optional and listed at the end.

### Database

Create a database named `task_manager` on PostgreSQL running at `localhost:5432`.

### Backend

From `demo/`, create `src/main/resources/application-local.properties`. This file is gitignored.

```properties
spring.datasource.username=your_postgres_user
spring.datasource.password=your_postgres_password
```

`application.properties` reads those values as `DB_USERNAME` and `DB_PASSWORD` and activates the `local` profile. The API listens on port 5001. Hibernate updates the schema on startup (`ddl-auto=update`).

```bash
cd demo
./mvnw spring-boot:run
```

Run the unit tests from the same directory:

```bash
./mvnw test
```

The tests mock the database, so PostgreSQL does not need to be running.

### Frontend

The UI runs on port 5173 and calls `http://localhost:5001` with the session cookie.

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Register an account, then log in. Register does not start a session.

### Docker

The image builds both apps and starts them from `/task_manager`. PostgreSQL stays on the host. The container reaches it at `host.docker.internal:5432`. Pass the same username and password you put in `application-local.properties`.

```bash
docker build -t task-manager .
docker run --rm -p 5173:5173 -p 5001:5001 \
  -e DB_USERNAME=your_postgres_user \
  -e DB_PASSWORD='your_postgres_password' \
  task-manager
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
