package com.openuni.connect.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.openuni.connect.entity.Enrollment;
import java.util.Optional;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    // enrollment.student.id
    List<Enrollment> findByStudent_Id(Long studentId);

    // enrollment.course.id
    List<Enrollment> findByCourse_Id(Long courseId);

    // enrollment.student.id AND enrollment.course.id
    boolean existsByStudent_IdAndCourse_Id(Long studentId, Long courseId);

    java.util.Optional<Enrollment> findByStudent_IdAndCourse_Id(Long studentId, Long courseId);

    void deleteByStudent_IdAndCourse_Id(Long studentId, Long courseId);
}