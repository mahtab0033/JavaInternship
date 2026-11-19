# Student Management System

A REST API backend built with Java 17, Spring Boot, Spring Data JPA and MySQL.

## Features
- Create a student
- List all students
- Get a student by ID
- Update a student
- Delete a student
- Search students by name
- Calculate average marks
- Request validation and centralized error handling

## Requirements
- JDK 17 or later
- Maven 3.6+ (or use the Maven support in your IDE)
- MySQL Server
- VS Code with Extension Pack for Java and Spring Boot Extension Pack (recommended)

## Setup
1. Extract this ZIP and open the `student-management-system` folder in VS Code.
2. Start your MySQL server.
3. Open `src/main/resources/application.properties`.
4. Replace `YOUR_MYSQL_PASSWORD` with your MySQL password. Change the username too if needed.
5. Open a terminal in the project root and run:

   ```bash
   mvn spring-boot:run
   ```

6. The API will be available at `http://localhost:8080`.

The database `student_db` is created automatically by the JDBC URL. Hibernate creates/updates the `students` table.

## API endpoints

| Method | URL | Purpose |
|---|---|---|
| POST | `/api/students` | Create student |
| GET | `/api/students` | List students |
| GET | `/api/students/{id}` | Get student |
| PUT | `/api/students/{id}` | Update student |
| DELETE | `/api/students/{id}` | Delete student |
| GET | `/api/students/search?name=rahul` | Search by name |
| GET | `/api/students/average-marks` | Average marks |

## Example POST body
```json
{
  "name": "Rahul Kumar",
  "email": "rahul@example.com",
  "course": "Java Backend Development",
  "marks": 85.5
}
```

Use Postman or another API client to send requests. For POST and PUT, select **Body -> raw -> JSON**.

## Notes
- Email addresses must be unique.
- Marks must be between 0 and 100.
- This is an educational starter project. Before production use, add authentication/authorization, secure secrets, automated tests, pagination and deployment configuration.
