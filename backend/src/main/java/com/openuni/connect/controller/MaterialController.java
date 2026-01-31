package com.openuni.connect.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.openuni.connect.dto.MaterialRequest;
import com.openuni.connect.entity.CourseMaterial;
import com.openuni.connect.service.CourseMaterialService;

@RestController
@RequestMapping("/courses/{courseId}/materials")
public class MaterialController {

    private final CourseMaterialService courseMaterialService;

    public MaterialController(CourseMaterialService courseMaterialService) {
        this.courseMaterialService = courseMaterialService;
    }

    // ✅ GET /courses/{courseId}/materials
    @GetMapping
    public List<CourseMaterial> getByCourse(@PathVariable Long courseId) {
        return courseMaterialService.getMaterials(courseId);
    }

    // ✅ POST /courses/{courseId}/materials  (ADMIN)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CourseMaterial create(@PathVariable Long courseId,
                                 @Valid @RequestBody MaterialRequest request) {
        return courseMaterialService.addMaterial(courseId, request);
    }

    // ✅ DELETE /courses/{courseId}/materials/{materialId}  (ADMIN)
    @DeleteMapping("/{materialId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long courseId,
                       @PathVariable Long materialId) {
        // courseId is included for clean URL + security matching
        courseMaterialService.deleteMaterial(materialId);
    }
}
