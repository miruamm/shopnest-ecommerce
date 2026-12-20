# ShopNest – E-commerce course project

React + Material UI frontend, Java Spring Boot backend, PostgreSQL database, Firebase Authentication.

```
Report.pdf      Project report
SourceCode/
├── frontend/   React 19 + Material UI (Vite dev server, port 5173)
├── backend/    Spring Boot 4 + Java 21 (REST API, port 8080)
└── database/   ecommdb_backup.dump (pg_dump -F c) and schema.sql
```

## Features (mapped to the assignment)

| # | Requirement | Where |
|---|-------------|-------|
| 1 | Layered back-end: Controller, Service, Repository, Entity, DTO, Security, Exception Handling | `SourceCode/backend/src/main/java/com/ecommerce/backend/*` (one package per layer) |
| 2 | User and admin security with Firebase | Login with e-mail/password or Google (`SourceCode/frontend/src/pages/LoginPage.jsx`); backend verifies the Firebase ID token and gives `ROLE_USER` / `ROLE_ADMIN` (`security/`) |
| 3 | Transaction history with dates | "My orders" page (`SourceCode/frontend/src/pages/OrdersPage.jsx`, `GET /api/orders/my`) |
| 4 | Users ask questions about products, admins answer | Product page Q&A (`components/QuestionsSection.jsx`), admin "Messages" tab |
| 5 | Admin page: add product, change stock, answer messages | `SourceCode/frontend/src/pages/admin/*` – three tabs |
| 6 | UI/UX principles | Consistent theme, loading skeletons, snackbars, empty states, colour-coded stock, responsive grid, accessible labels |

## How to run

Requirements: Java 21, Maven, Node.js, PostgreSQL 16 (Docker container `ecommdb`, database `ecommdb`, user/password `postgres`/`postgres`, port 5432).

1. **Database** – start the container: `docker start ecommdb`.
   To restore the exported data into an empty database:
   `pg_restore -U postgres -h localhost -p 5432 -d ecommdb --clean --if-exists SourceCode/database/ecommdb_backup.dump`
   (or `docker exec -i ecommdb pg_restore -U postgres -d ecommdb --clean --if-exists < SourceCode/database/ecommdb_backup.dump`).
   Without a restore, Hibernate creates the tables and 10 demo products on first start.
2. **Backend** – `cd SourceCode/backend && mvn spring-boot:run` → http://localhost:8080
   Tests: `mvn test` (8 integration tests against PostgreSQL, rolled back after each test).
3. **Frontend** – `cd SourceCode/frontend && npm install && npm run dev` → http://localhost:5173

Firebase settings: `SourceCode/frontend/.env` (web app config) and `SourceCode/backend/src/main/resources/application.properties`
(`app.firebase.project-id`, `app.admin-emails`). An e-mail listed in `app.admin-emails` becomes ADMIN after it logs in
with a verified e-mail (Google sign-in is always verified).

## REST API

| Method | Path | Who |
|--------|------|-----|
| GET | `/api/products`, `/api/products/{id}` | everyone |
| GET | `/api/products/{id}/questions` | everyone |
| POST | `/api/products/{id}/questions` | logged-in user |
| GET | `/api/me` | logged-in user |
| POST | `/api/orders` | logged-in user (checkout) |
| GET | `/api/orders/my` | logged-in user (own history only) |
| POST / PUT | `/api/admin/products`, `/api/admin/products/{id}` | admin |
| PATCH | `/api/admin/products/{id}/stock` | admin |
| GET | `/api/admin/questions?unansweredOnly=true` | admin |
| PUT | `/api/admin/questions/{id}/answer` | admin |

Errors always come back as JSON: `{ timestamp, status, error, message, path, fieldErrors }`.
