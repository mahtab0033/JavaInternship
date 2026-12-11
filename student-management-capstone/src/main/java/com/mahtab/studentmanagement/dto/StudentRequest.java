package com.mahtab.studentmanagement.dto;
import jakarta.validation.constraints.*;
public class StudentRequest {
 @NotBlank @Size(max=80) private String firstName;
 @NotBlank @Size(max=80) private String lastName;
 @NotBlank @Email @Size(max=120) private String email;
 @Pattern(regexp="^[0-9+() -]{7,20}$", message="Phone must contain 7 to 20 valid characters") private String phone;
 @NotBlank @Size(max=100) private String course;
 @NotNull @Min(15) @Max(100) private Integer age;
 @NotNull @DecimalMin("0.0") @DecimalMax("100.0") private Double percentage;
 public String getFirstName(){return firstName;} public void setFirstName(String v){firstName=v;}
 public String getLastName(){return lastName;} public void setLastName(String v){lastName=v;}
 public String getEmail(){return email;} public void setEmail(String v){email=v;}
 public String getPhone(){return phone;} public void setPhone(String v){phone=v;}
 public String getCourse(){return course;} public void setCourse(String v){course=v;}
 public Integer getAge(){return age;} public void setAge(Integer v){age=v;}
 public Double getPercentage(){return percentage;} public void setPercentage(Double v){percentage=v;}
}
