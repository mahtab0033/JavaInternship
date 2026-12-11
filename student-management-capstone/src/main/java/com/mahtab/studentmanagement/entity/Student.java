package com.mahtab.studentmanagement.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity
@Table(name="students", uniqueConstraints=@UniqueConstraint(columnNames="email"))
public class Student {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,length=80) private String firstName;
 @Column(nullable=false,length=80) private String lastName;
 @Column(nullable=false,length=120,unique=true) private String email;
 @Column(length=20) private String phone;
 @Column(nullable=false,length=100) private String course;
 @Column(nullable=false) private Integer age;
 @Column(nullable=false) private Double percentage;
 private LocalDateTime createdAt;
 private LocalDateTime updatedAt;
 @PrePersist void onCreate(){createdAt=LocalDateTime.now();updatedAt=createdAt;}
 @PreUpdate void onUpdate(){updatedAt=LocalDateTime.now();}
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public String getFirstName(){return firstName;} public void setFirstName(String v){firstName=v;}
 public String getLastName(){return lastName;} public void setLastName(String v){lastName=v;}
 public String getEmail(){return email;} public void setEmail(String v){email=v;}
 public String getPhone(){return phone;} public void setPhone(String v){phone=v;}
 public String getCourse(){return course;} public void setCourse(String v){course=v;}
 public Integer getAge(){return age;} public void setAge(Integer v){age=v;}
 public Double getPercentage(){return percentage;} public void setPercentage(Double v){percentage=v;}
 public LocalDateTime getCreatedAt(){return createdAt;} public LocalDateTime getUpdatedAt(){return updatedAt;}
}
