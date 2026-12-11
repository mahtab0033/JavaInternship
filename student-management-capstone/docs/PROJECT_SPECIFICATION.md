# Project Specification

## Project title
Advanced Student Management System

## Problem statement
Educational institutes need a consistent way to store, retrieve, update, and maintain student information. Manual records can be difficult to search and maintain. This project provides a REST API for centralized student record management.

## Objectives
- Provide CRUD operations for student records.
- Validate user-supplied data before persistence.
- Prevent duplicate email addresses.
- Support searching, pagination, and sorting.
- Return consistent error responses.
- Verify core workflows using automated integration tests.

## Functional requirements
1. Create a student with name, email, phone, course, age, and percentage.
2. View all students with pagination and sorting.
3. Search by name, email, or course.
4. View, update, and delete a student by ID.
5. View the total student count.

## Non-functional requirements
Maintainable layered code, input validation, predictable API responses, database persistence, and automated test coverage for core API behavior.

## Architecture
Client (Postman/Frontend) -> REST Controller -> Service Layer -> Spring Data JPA Repository -> MySQL Database. DTOs separate API input/output from persistence entities. GlobalExceptionHandler maps common failures to HTTP responses.

## Limitations / future scope
Authentication and role-based authorization, a separate frontend, audit reports, file uploads, and production monitoring can be added in a future version.
