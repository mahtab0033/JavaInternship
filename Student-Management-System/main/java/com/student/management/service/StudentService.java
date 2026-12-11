package com.student.management.service;

import com.student.management.entity.Student;
import com.student.management.exception.StudentNotFoundException;
import com.student.management.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {
    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    public Student addStudent(Student student) {
        return repository.save(student);
    }

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    public Student getStudentById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(
                        "Student not found with ID: " + id));
    }

    public Student updateStudent(Long id, Student updatedStudent) {
        Student existing = getStudentById(id);
        existing.setName(updatedStudent.getName());
        existing.setEmail(updatedStudent.getEmail());
        existing.setCourse(updatedStudent.getCourse());
        existing.setMarks(updatedStudent.getMarks());
        return repository.save(existing);
    }

    public void deleteStudent(Long id) {
        repository.delete(getStudentById(id));
    }

    public List<Student> searchStudent(String name) {
        return repository.findByNameContainingIgnoreCase(name);
    }

    public double calculateAverageMarks() {
        List<Student> students = repository.findAll();
        if (students.isEmpty()) {
            return 0.0;
        }
        return students.stream()
                .mapToDouble(Student::getMarks)
                .average()
                .orElse(0.0);
    }
}
