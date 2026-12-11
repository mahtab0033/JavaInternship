# Advanced Student Management System

A Java 17 + Spring Boot REST API capstone project for managing student records. It includes CRUD operations, validation, pagination, sorting, searching, centralized error responses, MySQL persistence, OpenAPI/Swagger documentation, integration tests, and Docker deployment configuration.

## Requirements
- JDK 17 or newer
- Maven 3.8+
- MySQL 8+ (or Docker Desktop)

## Run locally
1. Create a MySQL database (or let the JDBC URL create it): `student_management`.
2. Open `src/main/resources/application.properties` and replace `change_me` with your MySQL password. Alternatively set environment variables `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.
3. From this folder run:
   ```bash
   mvn clean test
   mvn spring-boot:run
   ```
4. API base URL: `http://localhost:8080/api`
5. Swagger UI: `http://localhost:8080/swagger-ui.html`

## Run with Docker
Install and start Docker Desktop, then run:
```bash
docker compose up --build
```
The compose file starts MySQL and the API. The sample database password is for local development only; change it before any public deployment.

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/students` | Create a student |
| GET | `/api/students` | List students (pagination/sorting) |
| GET | `/api/students/{id}` | Get one student |
| PUT | `/api/students/{id}` | Update a student |
| DELETE | `/api/students/{id}` | Delete a student |
| GET | `/api/dashboard/summary` | Student count |

List query parameters: `search`, `page` (default 0), `size` (default 10, max 100), `sortBy` (id, firstName, lastName, email, course, age, percentage, createdAt), `direction` (asc/desc).

## Example request body
```json
{
  "firstName": "Aman",
  "lastName": "Kumar",
  "email": "aman@example.com",
  "phone": "9876543210",
  "course": "Java Backend",
  "age": 21,
  "percentage": 85.5
}
```

## Testing
Run `mvn clean test`. Integration tests use an in-memory H2 database, so they do not require a running MySQL server. Tests cover student creation/listing, invalid input, and missing records. Do not claim tests passed until the command has completed successfully on your machine.

## Project structure
- `controller`: REST endpoints
- `service`: business logic and DTO mapping
- `repository`: Spring Data JPA queries
- `entity`: database entity
- `dto`: request/response objects
- `exception`: centralized API error handling
- `src/test`: integration tests

## Notes
This is a backend REST API; it does not include a separate web frontend or production authentication. Before exposing it publicly, configure HTTPS, secrets management, authentication/authorization, database backups, and production logging/monitoring.
