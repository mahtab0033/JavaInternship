package com.mahtab.studentmanagement.service;
import com.mahtab.studentmanagement.dto.*;
import com.mahtab.studentmanagement.entity.Student;
import com.mahtab.studentmanagement.exception.*;
import com.mahtab.studentmanagement.repository.StudentRepository;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
@Service
@Transactional
public class StudentService {
 private final StudentRepository repository;
 public StudentService(StudentRepository repository){this.repository=repository;}
 public StudentResponse create(StudentRequest r){
  if(repository.existsByEmail(r.getEmail())) throw new DuplicateResourceException("Email is already registered.");
  Student s=new Student();copy(r,s);return toResponse(repository.save(s));
 }
 @Transactional(readOnly=true) public Page<StudentResponse> getAll(String q,int page,int size,String sortBy,String direction){
  if(page<0||size<1||size>100) throw new IllegalArgumentException("Page must be >= 0 and size must be between 1 and 100.");
  String field=java.util.Set.of("id","firstName","lastName","email","course","age","percentage","createdAt").contains(sortBy)?sortBy:"id";
  Sort sort="desc".equalsIgnoreCase(direction)?Sort.by(field).descending():Sort.by(field).ascending();
  Page<Student> result=(q==null||q.isBlank())?repository.findAll(PageRequest.of(page,size,sort)):repository.search(q.trim(),PageRequest.of(page,size,sort));
  return result.map(this::toResponse);
 }
 @Transactional(readOnly=true) public StudentResponse getById(Long id){return toResponse(find(id));}
 public StudentResponse update(Long id,StudentRequest r){
  Student s=find(id);
  repository.findByEmail(r.getEmail()).filter(existing->!existing.getId().equals(id)).ifPresent(x->{throw new DuplicateResourceException("Email is already registered to another student.");});
  copy(r,s);return toResponse(repository.save(s));
 }
 public void delete(Long id){repository.delete(find(id));}
 private Student find(Long id){return repository.findById(id).orElseThrow(()->new ResourceNotFoundException("Student not found with id: "+id));}
 private void copy(StudentRequest r,Student s){s.setFirstName(r.getFirstName().trim());s.setLastName(r.getLastName().trim());s.setEmail(r.getEmail().trim().toLowerCase());s.setPhone(r.getPhone());s.setCourse(r.getCourse().trim());s.setAge(r.getAge());s.setPercentage(r.getPercentage());}
 private StudentResponse toResponse(Student s){return new StudentResponse(s.getId(),s.getFirstName(),s.getLastName(),s.getEmail(),s.getPhone(),s.getCourse(),s.getAge(),s.getPercentage(),s.getCreatedAt(),s.getUpdatedAt());}
}
