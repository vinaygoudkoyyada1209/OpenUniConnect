package com.openuni.connect.dto;

import jakarta.validation.constraints.NotNull;

public class SubmitRequest {

    @NotNull
    private Long assignmentId;

    // simple for now: text submission or link (no file upload yet)
    private String content;
    private String attachmentUrl;

    public Long getAssignmentId() { return assignmentId; }
    public void setAssignmentId(Long assignmentId) { this.assignmentId = assignmentId; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getAttachmentUrl() { return attachmentUrl; }
    public void setAttachmentUrl(String attachmentUrl) { this.attachmentUrl = attachmentUrl; }
}
