package com.openuni.connect.service;

import com.openuni.connect.dto.MaterialRequest;
import com.openuni.connect.entity.Course;
import com.openuni.connect.entity.CourseMaterial;
import com.openuni.connect.exception.ResourceNotFoundException;
import com.openuni.connect.repository.CourseMaterialRepository;
import com.openuni.connect.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseMaterialService {

    private final CourseRepository courseRepository;
    private final CourseMaterialRepository materialRepository;

    public CourseMaterialService(CourseRepository courseRepository,
                                 CourseMaterialRepository materialRepository) {
        this.courseRepository = courseRepository;
        this.materialRepository = materialRepository;
    }

    public CourseMaterial addMaterial(Long courseId, MaterialRequest req) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        CourseMaterial material = new CourseMaterial();
        material.setCourse(course);
        material.setTitle(req.getTitle());
        material.setUrl(req.getUrl());
        material.setType(req.getType().toUpperCase());

        return materialRepository.save(material);
    }

    public List<CourseMaterial> getMaterials(Long courseId) {
        // validate course exists so 404 is clear
        courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        return materialRepository.findByCourseIdOrderByCreatedAtDesc(courseId);
    }
    public void deleteMaterial(Long materialId) {
        if (!materialRepository.existsById(materialId)) {
            throw new ResourceNotFoundException("Material not found: " + materialId);
        }
        materialRepository.deleteById(materialId);
    }

}
