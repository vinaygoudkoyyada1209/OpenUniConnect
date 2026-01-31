package com.openuni.connect.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.openuni.connect.entity.Student;
import java.util.Optional;



public interface StudentRepository extends JpaRepository<Student, Long> {
	boolean existsByEmail(String email);
	Optional<Student> findByEmail(String email);

}
