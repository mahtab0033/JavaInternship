package com.mahtab.studentmanagement.repository;
import com.mahtab.studentmanagement.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
public interface StudentRepository extends JpaRepository<Student,Long> {
 boolean existsByEmail(String email);
 Optional<Student> findByEmail(String email);
 @Query("select s from Student s where lower(s.firstName) like lower(concat('%',:q,'%')) or lower(s.lastName) like lower(concat('%',:q,'%')) or lower(s.email) like lower(concat('%',:q,'%')) or lower(s.course) like lower(concat('%',:q,'%'))")
 Page<Student> search(@Param("q") String query, Pageable pageable);
}
