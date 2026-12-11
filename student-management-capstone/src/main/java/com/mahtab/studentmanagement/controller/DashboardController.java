package com.mahtab.studentmanagement.controller;
import com.mahtab.studentmanagement.repository.StudentRepository;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
 private final StudentRepository repository;
 public DashboardController(StudentRepository repository){this.repository=repository;}
 @GetMapping("/summary") public Map<String,Long> summary(){return Map.of("totalStudents",repository.count());}
}
