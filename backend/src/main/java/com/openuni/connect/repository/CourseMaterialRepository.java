package com.openuni.connect.repository;

import com.openuni.connect.entity.CourseMaterial;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseMaterialRepository extends JpaRepository<CourseMaterial, Long> {
    List<CourseMaterial> findByCourseIdOrderByCreatedAtDesc(Long courseId);
}
