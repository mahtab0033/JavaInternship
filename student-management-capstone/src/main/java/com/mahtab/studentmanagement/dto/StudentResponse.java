package com.mahtab.studentmanagement.dto;
import java.time.LocalDateTime;
public record StudentResponse(Long id,String firstName,String lastName,String email,String phone,String course,
 Integer age,Double percentage,LocalDateTime createdAt,LocalDateTime updatedAt) {}
