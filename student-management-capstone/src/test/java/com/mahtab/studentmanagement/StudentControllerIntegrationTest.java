package com.mahtab.studentmanagement;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mahtab.studentmanagement.dto.StudentRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest @AutoConfigureMockMvc
class StudentControllerIntegrationTest {
 @Autowired MockMvc mvc; @Autowired ObjectMapper mapper;
 private StudentRequest request(String email){
  StudentRequest r=new StudentRequest();r.setFirstName("Aman");r.setLastName("Kumar");r.setEmail(email);r.setPhone("9876543210");r.setCourse("Java");r.setAge(21);r.setPercentage(85.5);return r;
 }
 @Test void createAndFetchStudent() throws Exception {
  String body=mapper.writeValueAsString(request("aman@test.com"));
  mvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isCreated()).andExpect(jsonPath("$.id").exists()).andExpect(jsonPath("$.email").value("aman@test.com"));
  mvc.perform(get("/api/students").param("search","aman")).andExpect(status().isOk()).andExpect(jsonPath("$.content[0].firstName").value("Aman"));
 }
 @Test void rejectsInvalidStudent() throws Exception {
  StudentRequest r=request("not-an-email");r.setAge(10);
  mvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(r))).andExpect(status().isBadRequest()).andExpect(jsonPath("$.details.email").exists());
 }
 @Test void returnsNotFoundForUnknownStudent() throws Exception {
  mvc.perform(get("/api/students/99999")).andExpect(status().isNotFound());
 }
 @Test void servesFrontendIndexPage() throws Exception {
  mvc.perform(get("/index.html")).andExpect(status().isOk()).andExpect(content().string(org.hamcrest.Matchers.containsString("Student Management System")));
 }
}
