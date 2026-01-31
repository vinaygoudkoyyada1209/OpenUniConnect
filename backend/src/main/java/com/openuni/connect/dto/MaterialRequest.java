package com.openuni.connect.dto;

import jakarta.validation.constraints.NotBlank;

public class MaterialRequest {

    @NotBlank
    private String title;

    @NotBlank
    private String url;

    @NotBlank
    private String type;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
}
