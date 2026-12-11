# API Test Cases

Use Swagger UI (`/swagger-ui.html`) or Postman after starting the application.

| ID | Scenario | Request | Expected result |
|---|---|---|---|
| TC-01 | Create valid student | POST `/api/students` with valid JSON | 201 Created |
| TC-02 | List students | GET `/api/students` | 200 OK with page content |
| TC-03 | Search student | GET `/api/students?search=aman` | 200 OK; matching records |
| TC-04 | Get existing student | GET `/api/students/{id}` | 200 OK |
| TC-05 | Unknown student | GET `/api/students/99999` | 404 Not Found |
| TC-06 | Update student | PUT `/api/students/{id}` | 200 OK |
| TC-07 | Delete student | DELETE `/api/students/{id}` | 204 No Content |
| TC-08 | Invalid email/age | POST with invalid fields | 400 Bad Request |
| TC-09 | Duplicate email | POST same email twice | 409 Conflict |
| TC-10 | Pagination | GET `/api/students?page=0&size=5` | 200 OK, max 5 records |

Example valid request:
```json
{"firstName":"Aman","lastName":"Kumar","email":"aman@example.com","phone":"9876543210","course":"Java","age":21,"percentage":85.5}
```

Capture screenshots only after executing each request on the local running application. Record actual outcomes in the internship submission.
