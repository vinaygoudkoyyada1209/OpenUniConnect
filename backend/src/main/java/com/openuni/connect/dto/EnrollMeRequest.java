package com.openuni.connect.dto;

import jakarta.validation.constraints.NotNull;

public class EnrollMeRequest {

    @NotNull
    private Long courseId;

    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
}
