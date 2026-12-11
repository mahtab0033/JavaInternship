package com.mahtab.studentmanagement.exception;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.*;
@RestControllerAdvice
public class GlobalExceptionHandler {
 @ExceptionHandler(ResourceNotFoundException.class)
 ResponseEntity<Map<String,Object>> notFound(ResourceNotFoundException ex){return response(HttpStatus.NOT_FOUND,ex.getMessage());}
 @ExceptionHandler(DuplicateResourceException.class)
 ResponseEntity<Map<String,Object>> duplicate(DuplicateResourceException ex){return response(HttpStatus.CONFLICT,ex.getMessage());}
 @ExceptionHandler(MethodArgumentNotValidException.class)
 ResponseEntity<Map<String,Object>> validation(MethodArgumentNotValidException ex){
  Map<String,String> errors=new LinkedHashMap<>();
  ex.getBindingResult().getFieldErrors().forEach(e->errors.put(e.getField(),e.getDefaultMessage()));
  Map<String,Object> body=new LinkedHashMap<>();body.put("timestamp",LocalDateTime.now());body.put("status",400);body.put("error","Validation failed");body.put("details",errors);
  return ResponseEntity.badRequest().body(body);
 }
 @ExceptionHandler(DataIntegrityViolationException.class)
 ResponseEntity<Map<String,Object>> integrity(DataIntegrityViolationException ex){return response(HttpStatus.CONFLICT,"A record with this unique value already exists.");}
 @ExceptionHandler(Exception.class)
 ResponseEntity<Map<String,Object>> unexpected(Exception ex){return response(HttpStatus.INTERNAL_SERVER_ERROR,"An unexpected error occurred.");}
 private ResponseEntity<Map<String,Object>> response(HttpStatus status,String message){
  Map<String,Object> body=new LinkedHashMap<>();body.put("timestamp",LocalDateTime.now());body.put("status",status.value());body.put("error",status.getReasonPhrase());body.put("message",message);
  return ResponseEntity.status(status).body(body);
 }
}
